import { startStub } from './stub-server';

export interface FakeSubmission {
  id: number;
  contestId: number;
  index: string;
  verdict?: string;
  tags?: string[];
  daysAgo?: number;
}

/** Behaves like the parts of the Codeforces API the app uses. */
export async function startFakeCodeforces() {
  const state = {
    problems: [] as object[],
    users: {} as Record<
      string,
      { rating?: number; submissions: FakeSubmission[] }
    >,
    down: false,
  };
  const notFound = (handle: string) => ({
    status: 400,
    body: {
      status: 'FAILED',
      comment: `handles: User with handle ${handle} not found`,
    },
  });

  const stub = await startStub(({ path, query }) => {
    if (state.down) return { status: 503, body: {} };
    const ok = (result: unknown) => ({ body: { status: 'OK', result } });

    if (path === '/problemset.problems')
      return ok({ problems: state.problems });
    if (path === '/user.info') {
      const handle = query.get('handles')!;
      const user = state.users[handle];
      return user ? ok([{ handle, rating: user.rating }]) : notFound(handle);
    }
    const handle = query.get('handle')!;
    const user = state.users[handle];
    if (!user) return notFound(handle);
    const from = Number(query.get('from')) - 1;
    const page = [...user.submissions]
      .sort((a, b) => b.id - a.id)
      .slice(from, from + Number(query.get('count')))
      .map((s) => ({
        id: s.id,
        verdict: s.verdict,
        creationTimeSeconds:
          Math.floor(Date.now() / 1000) - (s.daysAgo ?? 0) * 86400,
        problem: {
          contestId: s.contestId,
          index: s.index,
          name: `P${s.contestId}${s.index}`,
          tags: s.tags ?? [],
        },
      }));
    return ok(page);
  });
  return { ...stub, state };
}
