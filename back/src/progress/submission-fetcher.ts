import {
  CfSubmission,
  CodeforcesClient,
} from '../codeforces/codeforces.client';

const FIRST_PAGE_INCREMENTAL = 100;
// Large, because every extra page waits for the rate limit
const PAGE_SIZE = 10_000;

const isJudged = (s: CfSubmission) => !!s.verdict && s.verdict !== 'TESTING';

/**
 * Reads submissions newer than `lastId`, newest first, stopping as soon as an
 * already imported one appears.
 *
 * The returned cursor never moves past a submission that is still being
 * judged, so its final verdict is picked up by the next sync. Verdicts changed
 * later by a hack or rejudge are not revisited.
 */
export async function fetchNewSubmissions(
  client: Pick<CodeforcesClient, 'getSubmissions'>,
  handle: string,
  lastId: number | null,
): Promise<{ submissions: CfSubmission[]; cursor: number | null }> {
  // Keyed by id: pages shift if the user submits while we are reading
  const found = new Map<number, CfSubmission>();
  let from = 1;
  let size = lastId === null ? PAGE_SIZE : FIRST_PAGE_INCREMENTAL;

  for (;;) {
    const page = await client.getSubmissions(handle, from, size);
    const fresh = page.filter((s) => lastId === null || s.id > lastId);
    fresh.forEach((s) => found.set(s.id, s));
    if (fresh.length < page.length || page.length < size) break;
    from += size;
    size = PAGE_SIZE;
  }

  const all = [...found.values()];
  let oldestPending = Infinity;
  for (const s of all) {
    if (!isJudged(s)) oldestPending = Math.min(oldestPending, s.id);
  }
  let cursor = lastId;
  for (const s of all) {
    if (s.id < oldestPending && (cursor === null || s.id > cursor)) {
      cursor = s.id;
    }
  }
  return { submissions: all.filter(isJudged), cursor };
}
