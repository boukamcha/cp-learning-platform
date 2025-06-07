import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserCompletedProblem } from './entities/user-completed-problem.entity';
import { UserCompletedTopic } from './entities/user-completed-topic.entity';
import { RoadmapService } from '../roadmap/roadmap.service';
import { AuthService } from '../auth/auth.service';





@Injectable()
export class UserProgressService {
    constructor(
        @InjectRepository(UserCompletedProblem)
        private userCompletedProblemRepo: Repository<UserCompletedProblem>,
        @InjectRepository(UserCompletedTopic)
        private userCompletedTopicRepo: Repository<UserCompletedTopic>,
        private roadmapService: RoadmapService,
        private authService: AuthService,
    ) {}

  

    async markProblemCompleted(userId: number, problemId: number): Promise<UserCompletedProblem> {
        const existing = await this.userCompletedProblemRepo.findOne({ where: { user: { id: userId }, problem: { id: problemId } } });
        if (existing) return existing;

        const user = await this.authService.getUserById(userId);
        const problem = await this.roadmapService.findProblemById(problemId);
        if(!user || !problem) {
            throw new Error('User or Problem not found');
        }

        const completed = this.userCompletedProblemRepo.create({
            user: { id: userId },
            problem: { id: problemId },
        });

        const topic = problem.topic;
        const totalProblemsInTopic = await this.roadmapService.countProblemsByTopic(topic.id);
        const completedProblemsInTopic = await this.userCompletedProblemRepo.count({
            where: { user: { id: userId }, problem: { topic: { id: topic.id } } },
        });
        if (completedProblemsInTopic === totalProblemsInTopic) {
            const completedTopic = this.userCompletedTopicRepo.create({
                user: { id: userId },
                topic: { id: topic.id },
            });
            await this.userCompletedTopicRepo.save(completedTopic);
        }

        await this.authService.addXpToUser(userId,problem.xp);
        return this.userCompletedProblemRepo.save(completed);
    }


    async getCompletedProblemsByUser(userId: number): Promise<UserCompletedProblem[]> {
        return this.userCompletedProblemRepo.find({
            where: { user: { id: userId } },
        });
    }

    async getCompletedTopicsByUser(userId: number): Promise<UserCompletedTopic[]> {
        return this.userCompletedTopicRepo.find({
            where: { user: { id: userId } },  
        }); 
    }


    async syncWithCodeforces(userId: number): Promise<{ newCompletions: number }> {
        const user = await this.authService.getUserById(userId);
        if(!user){
            throw new Error("User does not exist");
        }
        if (!user.codeforcesHandle) {
            throw new Error("User has not set their Codeforces handle");
        }

        const response = await fetch(`https://codeforces.com/api/user.status?handle=${user.codeforcesHandle}&from=1&count=100000`);
        const data = await response.json();
        

        if (data.status !== 'OK') {
            throw new Error('Failed to fetch data from Codeforces');
        }

        const solvedSet = new Set<string>();

        for (const submission of data.result) {
            if (submission.verdict === 'OK') {
                solvedSet.add(`${submission.problem.contestId}-${submission.problem.index}`);
            }
        }

        const problems = await this.roadmapService.findAllProblems();
        let newCompletions = 0;
        console.log(`Found ${problems.length} problems in the roadmap.`);
        console.log(`User ${userId} has solved ${solvedSet.size} problems on Codeforces.`);

        for (const problem of problems) {
            const key = `${problem.contestId}-${problem.index}`;
            if (solvedSet.has(key)) {
                const existing = await this.userCompletedProblemRepo.findOne({
                    where: { user: { id: userId }, problem: { id: problem.id } },
                });
                if (!existing) {
                    await this.markProblemCompleted(userId, problem.id);
                    newCompletions++;
                }
            }
        }
        return { newCompletions };
    }



    async getSolvedProblemCount(userId: number): Promise<number> {
        return this.userCompletedProblemRepo.count({
            where: { user: { id: userId } },
        })
    }


}
