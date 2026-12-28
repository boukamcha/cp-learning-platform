import { CfSubmission } from '../codeforces/codeforces.client';
import { fetchNewSubmissions } from './submission-fetcher';

const submission = (id: number, verdict: string | undefined = 'OK') =>
  ({ id, verdict }) as CfSubmission;

/** Serves submissions newest first, as Codeforces does. */
function clientWith(submissions: CfSubmission[]) {
  const sorted = [...submissions].sort((a, b) => b.id - a.id);
  return {
    getSubmissions: jest.fn((_: string, from: number, count: number) =>
      Promise.resolve(sorted.slice(from - 1, from - 1 + count)),
    ),
  };
}
const range = (n: number) =>
  Array.from({ length: n }, (_, i) => submission(i + 1));

describe('fetchNewSubmissions', () => {
  it('reads every page on the first sync', async () => {
    const client = clientWith(range(23000));
    const result = await fetchNewSubmissions(client, 'u', null);
    expect(result.submissions).toHaveLength(23000);
    expect(result.cursor).toBe(23000);
    expect(client.getSubmissions).toHaveBeenCalledTimes(3);
  });

  it('stops at the first submission already imported', async () => {
    const client = clientWith(range(23000));
    const result = await fetchNewSubmissions(client, 'u', 22990);
    expect(result.submissions).toHaveLength(10);
    expect(client.getSubmissions).toHaveBeenCalledTimes(1);
  });

  it('misses nothing when there is more than one page of news', async () => {
    const result = await fetchNewSubmissions(clientWith(range(23000)), 'u', 50);
    expect(new Set(result.submissions.map((s) => s.id)).size).toBe(22950);
  });

  it('keeps the cursor when there is nothing new', async () => {
    const result = await fetchNewSubmissions(clientWith(range(5)), 'u', 5);
    expect(result).toEqual({ submissions: [], cursor: 5 });
    const empty = await fetchNewSubmissions(clientWith([]), 'u', null);
    expect(empty).toEqual({ submissions: [], cursor: null });
  });

  it('comes back for submissions that were still being judged', async () => {
    const pending = { id: 3 } as CfSubmission;
    const first = await fetchNewSubmissions(
      clientWith([submission(1), submission(2), pending, submission(4)]),
      'u',
      null,
    );
    expect(first.submissions.map((s) => s.id)).toEqual([4, 2, 1]);
    expect(first.cursor).toBe(2);

    const second = await fetchNewSubmissions(
      clientWith(range(4)),
      'u',
      first.cursor,
    );
    expect(second.submissions.map((s) => s.id)).toEqual([4, 3]);
    expect(second.cursor).toBe(4);
  });
});
