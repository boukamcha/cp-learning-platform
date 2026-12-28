import { BadGatewayException, BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { UserCompletedProblem } from './entities/user-completed-problem.entity';
import { UserCompletedTopic } from './entities/user-completed-topic.entity';
import { RoadmapService } from '../roadmap/roadmap.service';
import { AuthService } from '../auth/auth.service';
import { Inject, forwardRef } from '@nestjs/common';
import { UserProgressSummaryDto } from './dto/user-progress-summary.dto';
import { User } from '../auth/entities/user.entity';
import { UserSubmission } from './entities/user-submission.entity';
import { fetchNewSubmissions } from './submission-fetcher';
import { CodeforcesClient, CodeforcesRequestError } from '../codeforces/codeforces.client';
import { getLevelFromXp, xpForLevel } from '../common/levels';
import { computeStreak } from '../common/streak';

const INSERT_BATCH = 1000;

export interface SyncResult {
    newCompletions: number;
    newSubmissions: number;
}

@Injectable()
export class UserProgressService {
    private readonly logger = new Logger(UserProgressService.name);
    private readonly runningSyncs = new Map<number, Promise<SyncResult>>();

    constructor(
        @InjectRepository(UserCompletedProblem)
        private userCompletedProblemRepo: Repository<UserCompletedProblem>,
        @InjectRepository(UserCompletedTopic)
        private userCompletedTopicRepo: Repository<UserCompletedTopic>,
        @Inject(forwardRef(() => RoadmapService))
        private roadmapService: RoadmapService,
        private authService: AuthService,
        private codeforces: CodeforcesClient,
        private dataSource: DataSource,
    ) {}

  

    /**
     * Awards every roadmap problem the user has solved on Codeforces but not
     * been credited for, then any topic that is now finished. Safe to repeat.
     */
    private async applyCompletions(manager: EntityManager, user: User): Promise<number> {
        const solved = `
            SELECT "contestId", "index", MIN("submittedAt") AS "firstSolvedAt"
            FROM user_submission
            WHERE "userId" = $1 AND verdict = 'OK'
            GROUP BY "contestId", "index"`;

        // Rows created before completedAt existed
        await manager.query(
            `UPDATE user_completed_problem c
             SET "completedAt" = s."firstSolvedAt"
             FROM problem p JOIN (${solved}) s
               ON s."contestId" = p."contestId" AND s."index" = p."index"
             WHERE c."problemId" = p.id AND c."userId" = $1 AND c."completedAt" IS NULL`,
            [user.id],
        );

        const [totals] = await manager.query(
            `WITH added AS (
                INSERT INTO user_completed_problem ("userId", "problemId", "completedAt")
                SELECT $1, p.id, s."firstSolvedAt"
                FROM problem p JOIN (${solved}) s
                  ON s."contestId" = p."contestId" AND s."index" = p."index"
                ON CONFLICT ("userId", "problemId") DO NOTHING
                RETURNING "problemId"
             )
             SELECT COUNT(*)::int AS count, COALESCE(SUM(p.xp), 0)::int AS xp
             FROM added JOIN problem p ON p.id = added."problemId"`,
            [user.id],
        );

        // contestId 0 marks a link that is not a Codeforces problem, which can never sync
        await manager.query(
            `INSERT INTO user_completed_topic ("userId", "topicId")
             SELECT $1, p."topicId"
             FROM problem p
             LEFT JOIN user_completed_problem c ON c."problemId" = p.id AND c."userId" = $1
             WHERE p."contestId" > 0 AND p."topicId" IS NOT NULL
             GROUP BY p."topicId"
             HAVING COUNT(*) = COUNT(c.id)
             ON CONFLICT ("userId", "topicId") DO NOTHING`,
            [user.id],
        );

        user.xp += totals.xp;
        user.level = getLevelFromXp(user.xp);
        return totals.count;
    }


    async getCompletedProblemsByUser(userId: number): Promise<UserCompletedProblem[]> {
        return this.userCompletedProblemRepo.find({
            where: { user: { id: userId } },
            relations: ['user', 'problem']
        });
    }

    async getCompletedTopicsByUser(userId: number): Promise<UserCompletedTopic[]> {
        return this.userCompletedTopicRepo.find({
            where: { user: { id: userId } },  
            relations: ['user', 'topic'],
        }); 
    }


    /** Simultaneous requests for the same user share a single sync. */
    syncWithCodeforces(userId: number): Promise<SyncResult> {
        const running = this.runningSyncs.get(userId);
        if (running) return running;
        const sync = this.runSync(userId).finally(() => this.runningSyncs.delete(userId));
        this.runningSyncs.set(userId, sync);
        return sync;
    }

    private async runSync(userId: number): Promise<SyncResult> {
        const user = await this.authService.getUserById(userId);
        if (!user.codeforcesHandle) {
            throw new BadRequestException('User has not set their Codeforces handle');
        }

        let rating: number | undefined;
        let fetched: Awaited<ReturnType<typeof fetchNewSubmissions>>;
        try {
            rating = (await this.codeforces.getUser(user.codeforcesHandle)).rating;
            fetched = await fetchNewSubmissions(this.codeforces, user.codeforcesHandle, user.lastSubmissionId);
        } catch (error) {
            if (error instanceof CodeforcesRequestError) throw new BadRequestException(error.message);
            this.logger.error(error.message);
            throw new BadGatewayException('Codeforces is unavailable, try again later');
        }

        // Old "acm.sgu.ru" problems have no contest id and cannot be matched
        const rows = fetched.submissions
            .filter((s) => s.problem.contestId)
            .map((s) => ({
                userId,
                codeforcesId: s.id,
                contestId: s.problem.contestId!,
                index: s.problem.index,
                verdict: s.verdict!,
                rating: s.problem.rating ?? null,
                tags: s.problem.tags ?? [],
                submittedAt: new Date(s.creationTimeSeconds * 1000),
            }));

        // Submissions, rewards and cursor are saved together, so a failure part
        // way through is simply retried by the next sync.
        return this.dataSource.transaction(async (manager) => {
            const locked = await manager.findOneOrFail(User, {
                where: { id: userId },
                lock: { mode: 'pessimistic_write' },
            });
            for (let i = 0; i < rows.length; i += INSERT_BATCH) {
                await manager
                    .createQueryBuilder()
                    .insert()
                    .into(UserSubmission)
                    .values(rows.slice(i, i + INSERT_BATCH))
                    .orIgnore()
                    .updateEntity(false)
                    .execute();
            }
            const newCompletions = await this.applyCompletions(manager, locked);
            locked.lastSubmissionId = fetched.cursor;
            if (rating) locked.rating = rating;
            await manager.save(locked);
            return { newCompletions, newSubmissions: rows.length };
        });
    }



    async getSolvedProblemCount(userId: number): Promise<number> {
        return this.userCompletedProblemRepo.count({
            where: { user: { id: userId } },
        })
    }


    async getUserProgressSummary(userId: number): Promise<UserProgressSummaryDto> {
  // Fetch user progress info
  const user = await this.authService.getUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Fetch completed topics and problems counts
  const completedTopics = await this.userCompletedTopicRepo.count({where: { user: { id: userId } }});
  const totalTopics = await this.roadmapService.countAllTopics();

  const problemsSolved = await this.userCompletedProblemRepo.count({ where: { user: { id: userId } } });

  const level = user.level ?? 1;
  const xp = user.xp ?? 0;
  const nextLevelXp = xpForLevel(level + 1);
  const studyStreak = (await this.getStudyStreaks([userId])).get(userId) ?? 0;

  return {
    level,
    xp,
    nextLevelXp,
    topicsCompleted: completedTopics,
    totalTopics,
    problemsSolved,
    studyStreak,
  };
}

    /** Current streak per user: consecutive UTC days with an accepted submission. */
    async getStudyStreaks(userIds: number[]): Promise<Map<number, number>> {
        const rows: { userId: number; day: string }[] = await this.dataSource.query(
            `SELECT DISTINCT "userId", to_char("submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day
             FROM user_submission
             WHERE verdict = 'OK' AND "userId" = ANY($1)`,
            [userIds],
        );
        const daysByUser = new Map<number, string[]>(userIds.map((id) => [id, []]));
        for (const row of rows) daysByUser.get(row.userId)!.push(row.day);
        return new Map([...daysByUser].map(([id, days]) => [id, computeStreak(days)]));
    }
}
