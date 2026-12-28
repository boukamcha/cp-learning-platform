import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { CodeforcesProblem } from './entities/codeforces-problem.entity';
import { UserSubmission } from '../progress/entities/user-submission.entity';
import { AuthService } from '../auth/auth.service';
import { CodeforcesClient } from '../codeforces/codeforces.client';
import { backgroundJobsEnabled } from '../common/config';
import {
  Attempt,
  Candidate,
  computeTagSkills,
  rankCandidates,
  TagSkill,
  weakAreas,
} from './scoring';

export type RecommendationMode = 'normal' | 'challenge';

const UPSERT_BATCH = 1000;
const MIN_PROBLEM_RATING = 800;
const MAX_PROBLEM_RATING = 3500;
// Verdicts that say nothing about whether the user can solve the problem
const NEUTRAL_VERDICTS = ['COMPILATION_ERROR', 'SKIPPED'];

export function ratingWindow(rating: number, mode: RecommendationMode) {
  const clamped = Math.min(
    Math.max(rating, MIN_PROBLEM_RATING),
    MAX_PROBLEM_RATING - 100,
  );
  return mode === 'normal'
    ? { min: clamped - 100, max: clamped + 100 }
    : { min: clamped + 1, max: clamped + 300 };
}

@Injectable()
export class RecommendationService implements OnApplicationBootstrap {
  private readonly logger = new Logger(RecommendationService.name);

  constructor(
    @InjectRepository(CodeforcesProblem)
    private readonly problemRepo: Repository<CodeforcesProblem>,
    @InjectRepository(UserSubmission)
    private readonly submissionRepo: Repository<UserSubmission>,
    private readonly authService: AuthService,
    private readonly codeforces: CodeforcesClient,
  ) {}

  /** Fills an empty catalogue in the background, without delaying startup. */
  async onApplicationBootstrap() {
    if (backgroundJobsEnabled() && (await this.problemRepo.count()) === 0) {
      void this.scheduledSync();
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async scheduledSync() {
    if (!backgroundJobsEnabled()) return;
    try {
      const count = await this.syncProblems();
      this.logger.log(`Problem catalogue synced: ${count} problems`);
    } catch (error) {
      this.logger.error(`Problem catalogue sync failed: ${error.message}`);
    }
  }

  /** Inserts new problems and updates changed ones. Returns the number read. */
  async syncProblems(): Promise<number> {
    const problems = await this.codeforces.getProblems();
    const rows = problems
      .filter((p) => p.contestId)
      .map((p) => ({
        contestId: p.contestId!,
        index: p.index,
        name: p.name,
        rating: p.rating ?? null,
        tags: p.tags,
      }));

    for (let i = 0; i < rows.length; i += UPSERT_BATCH) {
      await this.problemRepo.upsert(rows.slice(i, i + UPSERT_BATCH), {
        conflictPaths: ['contestId', 'index'],
        skipUpdateIfNoValuesChanged: true,
      });
    }
    return rows.length;
  }

  async getTagSkills(userId: number): Promise<TagSkill[]> {
    const rows: Attempt[] = await this.submissionRepo.query(
      `WITH judged AS (
         SELECT *, MIN("codeforcesId") FILTER (WHERE verdict = 'OK')
                     OVER (PARTITION BY "contestId", "index") AS "firstOk"
         FROM user_submission
         WHERE "userId" = $1 AND NOT (verdict = ANY($2))
       )
       SELECT (ARRAY_AGG(to_json(tags) ORDER BY "codeforcesId" DESC))[1] AS tags,
              BOOL_OR(verdict = 'OK') AS solved,
              COUNT(*) FILTER (
                WHERE verdict <> 'OK'
                  AND ("firstOk" IS NULL OR "codeforcesId" < "firstOk")
              )::int AS failures,
              MAX("submittedAt") AS "lastSubmittedAt"
       FROM judged
       GROUP BY "contestId", "index"`,
      [userId, NEUTRAL_VERDICTS],
    );
    return computeTagSkills(rows);
  }

  async getWeakAreas(userId: number): Promise<TagSkill[]> {
    return weakAreas(await this.getTagSkills(userId));
  }

  async getRecommendations(
    userId: number,
    mode: RecommendationMode,
    limit: number,
  ) {
    const user = await this.authService.getUserById(userId);
    const window = ratingWindow(user.rating, mode);

    const [skills, candidates] = await Promise.all([
      this.getTagSkills(userId),
      this.problemRepo
        .createQueryBuilder('problem')
        .where('problem.rating BETWEEN :min AND :max', window)
        // "*special" marks joke and unusual-format rounds
        .andWhere(`NOT ('*special' = ANY(problem.tags))`)
        .andWhere(
          `NOT EXISTS (
             SELECT 1 FROM user_submission s
             WHERE s."userId" = :userId AND s.verdict = 'OK'
               AND s."contestId" = problem."contestId"
               AND s."index" = problem."index")`,
          { userId },
        )
        .getMany(),
    ]);

    const problems = rankCandidates(candidates as Candidate[], skills, window)
      .slice(0, limit)
      .map((p) => ({
        name: `${p.contestId}-${p.index}: ${p.name}`,
        link: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
        rating: p.rating,
        tags: p.tags,
        focusTags: p.focusTags,
        score: Number(p.score.toFixed(3)),
      }));

    return {
      mode,
      ratingWindow: window,
      weakAreas: weakAreas(skills),
      problems,
    };
  }
}
