import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserProgressService } from '../progress/progress.service';

export type Timeframe = 'all-time' | 'monthly' | 'weekly';

export interface LeaderboardEntry {
  id: number;
  name: string;
  xp: number;
  level: number;
  rank: number;
  codeforcesHandle: string;
  codeforcesRating: number;
  problemsSolved: number;
  topicsCompleted: number;
  studyStreak: number;
  weeklyXp: number;
  monthlyXp: number;
}

const TOP = 50;
const RANK_COLUMN: Record<Timeframe, string> = {
  'all-time': 'xp',
  monthly: '"monthlyXp"',
  weekly: '"weeklyXp"',
};

@Injectable()
export class LeaderboardService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly progress: UserProgressService,
  ) {}

  /** The top users, plus the caller's own entry wherever they rank. */
  async getLeaderboard(userId: number, timeframe: Timeframe) {
    const rows: Omit<LeaderboardEntry, 'studyStreak'>[] =
      await this.dataSource.query(
        `WITH earned AS (
           SELECT c."userId", COUNT(*)::int AS solved,
             COALESCE(SUM(p.xp) FILTER (WHERE c."completedAt" >=
               date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0)::int AS monthly,
             COALESCE(SUM(p.xp) FILTER (WHERE c."completedAt" >=
               date_trunc('week', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 0)::int AS weekly
           FROM user_completed_problem c JOIN problem p ON p.id = c."problemId"
           GROUP BY c."userId"
         ), topics AS (
           SELECT "userId", COUNT(*)::int AS completed
           FROM user_completed_topic GROUP BY "userId"
         ), stats AS (
           SELECT u.id, u.username AS name, u.xp, u.level,
             u."codeforcesHandle", u.rating AS "codeforcesRating",
             COALESCE(e.solved, 0) AS "problemsSolved",
             COALESCE(t.completed, 0) AS "topicsCompleted",
             COALESCE(e.monthly, 0) AS "monthlyXp",
             COALESCE(e.weekly, 0) AS "weeklyXp"
           FROM "AuthUser" u
           LEFT JOIN earned e ON e."userId" = u.id
           LEFT JOIN topics t ON t."userId" = u.id
         ), ranked AS (
           SELECT *,
             RANK() OVER (ORDER BY ${RANK_COLUMN[timeframe]} DESC)::int AS rank,
             ROW_NUMBER() OVER (ORDER BY ${RANK_COLUMN[timeframe]} DESC, id)::int AS position
           FROM stats
         )
         SELECT * FROM ranked WHERE position <= $1 OR id = $2 ORDER BY position`,
        [TOP, userId],
      );

    const [totals] = await this.dataSource.query(
      `SELECT (SELECT COUNT(*)::int FROM "AuthUser") AS users,
              (SELECT COUNT(*)::int FROM user_completed_problem) AS "problemsSolved",
              (SELECT COUNT(DISTINCT "userId")::int FROM user_submission
               WHERE "submittedAt" >= date_trunc('week', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
              ) AS "activeThisWeek"`,
    );

    const streaks = await this.progress.getStudyStreaks(rows.map((r) => r.id));
    const entries = rows.map((row) => {
      const { position, ...entry } = row as typeof row & { position: number };
      return {
        position,
        entry: { ...entry, studyStreak: streaks.get(row.id) ?? 0 },
      };
    });
    return {
      users: entries.filter((e) => e.position <= TOP).map((e) => e.entry),
      currentUser: entries.find((e) => e.entry.id === userId)?.entry ?? null,
      totals,
    };
  }
}
