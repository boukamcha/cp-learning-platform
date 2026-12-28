import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Problem } from './entities/problem.entity';
import { Repository } from 'typeorm';
import { Level } from './entities/level.entity';
import { Topic } from './entities/topic.entity';
import { Resource } from './entities/resource.entity';
import { extractContestIdAndIndex } from '../utils/codeforces';
import { RoadmapLevelDto } from './dto/roadmap.dto';
import { UserProgressService } from '../progress/progress.service';
import { Inject, forwardRef } from '@nestjs/common';



@Injectable()
export class RoadmapService {
    constructor(
    @InjectRepository(Level) 
    private levelRepository: Repository<Level>,
    @InjectRepository(Topic) 
    private topicRepository: Repository<Topic>,
    @InjectRepository(Problem) 
    private problemRepository: Repository<Problem>,
    @InjectRepository(Resource) 
    private resourceRepository: Repository<Resource>,
    @Inject(forwardRef(() => UserProgressService))
    private userProgressService: UserProgressService, // Assuming you have a UserProgressService to handle user progress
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

    async findProblemsByTopic(topicId: number): Promise<Problem[]> {
        return this.problemRepository.find({
            where: { topic: { id: topicId } },
        });
    }

    async findAllProblems(): Promise<Problem[]> {
        return this.problemRepository.find({
            relations: ['topic'],
        });
    }

    



    async createLevel(name: string): Promise<Level> {
    const level = this.levelRepository.create({ name });
    return await this.levelRepository.save(level);
  }

  async createTopic(name: string, description: string, level: Level): Promise<Topic> {
    const topic = this.topicRepository.create({ name, description, level });
    return await this.topicRepository.save(topic);
  }

  async createProblem(title: string, link: string, topic: Topic): Promise<Problem> {
    const { contestId, index } = extractContestIdAndIndex(link);
    const problem = this.problemRepository.create({
        title,
        link,
        contestId,
        index,
        xp: 100,
        topic,
    });
    return await this.problemRepository.save(problem);
  }

  async createResource(title: string, link: string, topic: Topic): Promise<Resource> {
    const resource = this.resourceRepository.create({ title, link, topic });
    return await this.resourceRepository.save(resource);
  }

  /** Returns false, changing nothing, if a roadmap is already loaded. */
  async seedFromRoadmap(roadmap: any): Promise<boolean> {
    if ((await this.levelRepository.count()) > 0) return false;
    for (const levelData of roadmap) {
      const level = await this.createLevel(levelData.name);

      for (const topicData of levelData.topics) {
        const topic = await this.createTopic(topicData.name, topicData.description, level);

        for (const problemData of topicData.problems) {
          const link = problemData.link;
          await this.createProblem(problemData.title, link, topic);
        }

        for (const resourceData of topicData.resources) {
          await this.createResource(resourceData.title, resourceData.link, topic);
        }
      }
    }
    return true;
  }


  async getRoadmapForUser(userId: number): Promise<RoadmapLevelDto[]> {
  const levels = await this.levelRepository.find({
    relations: ['topics', 'topics.problems', 'topics.resources'],
    order: { id: 'ASC', topics: { id: 'ASC', problems: { id: 'ASC' }, resources: { id: 'ASC' } } },
  });

  const completedTopicIds = await this.userProgressService.getCompletedTopicsByUser(userId)
    

  const completedProblemIds = await this.userProgressService.getCompletedProblemsByUser(userId)
    
  const completedTopicsSet = new Set(completedTopicIds.map(t => t.topic.id));
  const completedProblemsSet = new Set(completedProblemIds.map(p => p.problem.id));

  const roadmap = levels.map(level => ({
    level: level.id,
    title: level.name,
    description: '', 
    emoji: '', 
    topics: level.topics.map(topic => {
      const problems = topic.problems.map(problem => ({
        id: String(problem.id),
        title: problem.title,
        platform: 'Codeforces', 
        difficulty: 'Unknown',
        url: problem.link,
        isCompleted: completedProblemsSet.has(problem.id),
      }));

      const progress = problems.length
        ? Math.round((problems.filter(p => p.isCompleted).length / problems.length) * 100)
        : 0;

      return {
        id: String(topic.id),
        title: topic.name,
        description: topic.description,
        level: level.id,
        levelTitle: level.name,
        estimatedHours: 1, // add field in DB if needed
        problems,
        resources: topic.resources.map(resource => ({
          title: resource.title,
          type: 'article', 
          url: resource.link,
        })),
        progress,
        isCompleted: completedTopicsSet.has(topic.id),
        isUnlocked: true, 
      };
    }),
  }));

  return roadmap;
}

async countAllTopics(): Promise<number> {
    return this.topicRepository.count();
  }



}
