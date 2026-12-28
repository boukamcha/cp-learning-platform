import { getJwtSecret } from './config';
import { getLevelFromXp, xpForLevel } from './levels';
import { computeStreak } from './streak';

describe('levels', () => {
  it('keeps the original thresholds and continues past level 6', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(xpForLevel)).toEqual([
      0, 100, 300, 600, 1000, 1500, 2100,
    ]);
  });

  it.each([
    [0, 1],
    [99, 1],
    [100, 2],
    [299, 2],
    [300, 3],
    [20400, 20],
  ])('%i XP is level %i', (xp, level) =>
    expect(getLevelFromXp(xp)).toBe(level),
  );
});

describe('computeStreak', () => {
  const now = new Date('2026-03-02T00:30:00Z');

  it.each([
    ['no activity', [], 0],
    ['today only', ['2026-03-02'], 1],
    ['yesterday still counts', ['2026-03-01', '2026-02-28'], 2],
    ['two days ago is over', ['2026-02-28', '2026-02-27'], 0],
    ['stops at a gap', ['2026-03-02', '2026-03-01', '2026-02-27'], 2],
    ['any order', ['2026-02-28', '2026-03-02', '2026-03-01'], 3],
  ])('%s', (_, days, expected) =>
    expect(computeStreak(days, now)).toBe(expected),
  );
});

describe('getJwtSecret', () => {
  const original = process.env.JWT_SECRET;
  afterEach(() => {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
  });

  it('refuses a missing or short secret', () => {
    delete process.env.JWT_SECRET;
    expect(getJwtSecret).toThrow('JWT_SECRET');
    process.env.JWT_SECRET = 'secretKey';
    expect(getJwtSecret).toThrow('JWT_SECRET');
    process.env.JWT_SECRET = 'a'.repeat(32);
    expect(getJwtSecret()).toBe('a'.repeat(32));
  });
});
