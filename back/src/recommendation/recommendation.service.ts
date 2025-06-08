import { Injectable } from '@nestjs/common';
import { CodeforcesProblem } from './entities/codeforces-problem.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class RecommendationService {
    constructor(
    @InjectRepository(CodeforcesProblem)
    private problemRepo: Repository<CodeforcesProblem>,

    private readonly authService: AuthService
  ) {}

  async syncProblems(): Promise<string> {
    const url = 'https://codeforces.com/api/problemset.problems';
    const { data } = await axios.get(url);

    if (data.status !== 'OK') {
      throw new Error('Codeforces API failed');
    }

    const problems = data.result.problems;
    const bulk = problems.map((p) =>
      this.problemRepo.create({
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: p.rating ?? null,
        tags: p.tags,
      }),
    );

    await this.problemRepo.clear();
    await this.problemRepo.save(bulk);

    return `Saved `;
  }


  async getRecommendation(userId: number, mode: 'normal' | 'challenge') {
    let user = await this.authService.getUserById(userId);
    
    if (!user) {
      throw new Error('User not found');
    }
    const userRating = user.rating;
    let minRating: number, maxRating: number;

    if (mode === 'normal') {
      minRating = userRating - 100;
      maxRating = userRating + 100;
    } else {
      minRating = userRating + 1;
      maxRating = userRating + 300;
    }

    const problems = await this.problemRepo
      .createQueryBuilder('problem')
      .where('problem.rating BETWEEN :min AND :max', { min: minRating, max: maxRating })
      .getMany();

    if (problems.length === 0) {
      return { message: 'No problems found for this rating range.' };
    }

    const random = problems[Math.floor(Math.random() * problems.length)];
    return {
      name: `${random.contestId}-${random.index}: ${random.name}`,
      link: `https://codeforces.com/problemset/problem/${random.contestId}/${random.index}`,
      rating: random.rating,
    };
  }


}
