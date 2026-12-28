import { ratingWindow } from './recommendation.service';
import {
  Attempt,
  Candidate,
  computeTagSkills,
  rankCandidates,
  weakAreas,
} from './scoring';

const now = new Date('2026-06-01T00:00:00Z');
const attempt = (overrides: Partial<Attempt>): Attempt => ({
  tags: ['dp'],
  solved: true,
  failures: 0,
  lastSubmittedAt: now,
  ...overrides,
});
const masteryOf = (...attempts: Partial<Attempt>[]) =>
  computeTagSkills(attempts.map(attempt), now)[0].mastery;

describe('computeTagSkills', () => {
  it('computes the documented formula', () => {
    // Outcomes 1 and 1/(1 + 2 * 0.25), plus a prior worth three problems at 0.5
    expect(masteryOf({}, { failures: 2 })).toBeCloseTo((1 + 2 / 3 + 1.5) / 5);
  });

  it('orders outcomes: clean solve, struggled solve, unsolved', () => {
    const clean = masteryOf({});
    const struggled = masteryOf({ failures: 4 });
    const unsolved = masteryOf({ solved: false });
    expect(clean).toBeGreaterThan(struggled);
    expect(struggled).toBeGreaterThan(unsolved);
  });

  it('lets old failures fade', () => {
    const old = new Date('2025-06-01T00:00:00Z');
    expect(masteryOf({ solved: false, lastSubmittedAt: old })).toBeGreaterThan(
      masteryOf({ solved: false }),
    );
  });

  it('counts a problem towards each of its tags, weakest first', () => {
    const skills = computeTagSkills(
      [
        attempt({ tags: ['dp', 'math'], solved: false }),
        attempt({ tags: ['math'] }),
      ],
      now,
    );
    expect(skills.map((s) => [s.tag, s.attempted, s.solved])).toEqual([
      ['dp', 1, 0],
      ['math', 2, 1],
    ]);
  });
});

describe('weakAreas', () => {
  it('does not judge a mostly solved topic on one recent failure', () => {
    const longAgo = new Date('2022-01-01T00:00:00Z');
    const solvedLongAgo = Array.from({ length: 20 }, () =>
      attempt({ lastSubmittedAt: longAgo }),
    );
    const skills = computeTagSkills(
      [...solvedLongAgo, attempt({ solved: false })],
      now,
    );
    expect(weakAreas(skills)).toEqual([]);
  });

  it('needs three recent attempts and below-average results', () => {
    const fail = (tag: string) => attempt({ tags: [tag], solved: false });
    const skills = computeTagSkills(
      [
        ...['dp', 'dp', 'dp', 'trees', 'trees'].map(fail),
        ...Array.from({ length: 3 }, () => attempt({ tags: ['math'] })),
      ],
      now,
    );
    expect(weakAreas(skills).map((s) => s.tag)).toEqual(['dp']);
  });
});

describe('rankCandidates', () => {
  const window = { min: 1400, max: 1600 };
  const candidate = (contestId: number, rating: number, tags: string[]) =>
    ({ contestId, index: 'A', name: '', rating, tags }) as Candidate;
  const skills = computeTagSkills(
    [
      attempt({ tags: ['dp'], solved: false }),
      attempt({ tags: ['dp'], solved: false }),
      attempt({ tags: ['math'] }),
    ],
    now,
  );

  it('prefers weak tags, then ratings near the middle of the window', () => {
    const ranked = rankCandidates(
      [
        candidate(1, 1500, ['math']),
        candidate(2, 1600, ['dp']),
        candidate(3, 1500, ['dp']),
        candidate(4, 1500, ['unseen']),
      ],
      skills,
      window,
    );
    expect(ranked[0].contestId).toBe(3);
    expect(ranked[0].focusTags).toEqual(['dp']);
    expect(ranked.findIndex((c) => c.contestId === 4)).toBeLessThan(
      ranked.findIndex((c) => c.contestId === 1),
    );
  });

  it('does not depend on input order, and accepts untagged problems', () => {
    const list = [1, 2, 3].map((id) => candidate(id, 1500, []));
    const ids = (c: Candidate[]) =>
      rankCandidates(c, skills, window).map((r) => r.contestId);
    expect(ids(list)).toEqual(ids([...list].reverse()));
  });
});

describe('ratingWindow', () => {
  it.each([
    [1500, 'normal', 1400, 1600],
    [1500, 'challenge', 1501, 1800],
    [300, 'normal', 700, 900],
    [3900, 'normal', 3300, 3500],
  ] as const)('%i in %s mode', (rating, mode, min, max) =>
    expect(ratingWindow(rating, mode)).toEqual({ min, max }),
  );
});
