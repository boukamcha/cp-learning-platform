import { Module } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { RecommendationController } from './recommendation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodeforcesProblem } from './entities/codeforces-problem.entity';
import { AuthService } from 'src/auth/auth.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CodeforcesProblem]),AuthModule], 
  providers: [RecommendationService],
  controllers: [RecommendationController]
})
export class RecommendationModule {}
