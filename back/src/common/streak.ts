const DAY_MS = 24 * 60 * 60 * 1000;

const toDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * Consecutive active UTC days, counted back from today. A streak is still
 * alive if the last active day was yesterday.
 * @param days active days as YYYY-MM-DD, in any order
 */
export function computeStreak(days: string[], now = new Date()): number {
  const active = new Set(days);
  let cursor = now.getTime();
  if (!active.has(toDay(now))) cursor -= DAY_MS;

  let streak = 0;
  while (active.has(toDay(new Date(cursor)))) {
    streak++;
    cursor -= DAY_MS;
  }
  return streak;
}
