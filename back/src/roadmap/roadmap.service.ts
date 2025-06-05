import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Problem } from './entities/problem.entity';
import { Repository } from 'typeorm';
@Injectable()
export class RoadmapService {
    constructor(
    @InjectRepository(Problem)
        private readonly problemRepository: Repository<Problem>,
    ) {}

    async countProblemsByTopic(topicId: number): Promise<number> {
        return this.problemRepository.count({
        where: {
            topic: { id: topicId }
        }
        });
    }

    async findProblemById(problemId: number): Promise<Problem | null> {
        return this.problemRepository.findOne({
            where: { id: problemId },
            relations: ['topic'],
        });
    }

    // Find all problems in a topic
    async findProblemsByTopic(topicId: number): Promise<Problem[]> {
        return this.problemRepository.find({
            where: { topic: { id: topicId } },
        });
    }

    //find all problems 
    async findAllProblems(): Promise<Problem[]> {
        return this.problemRepository.find({
            relations: ['topic'],
        });
    }



}
