import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecommendationService } from './recommendation.service';
import { RecommendationController } from './recommendation.controller';
import { CodeforcesProblem } from './entities/codeforces-problem.entity';
import { UserSubmission } from '../progress/entities/user-submission.entity';
import { AuthModule } from '../auth/auth.module';
import { CodeforcesModule } from '../codeforces/codeforces.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CodeforcesProblem, UserSubmission]),
    AuthModule,
    JwtModule,
    CodeforcesModule,
  ],
  providers: [RecommendationService],
  controllers: [RecommendationController],
  exports: [RecommendationService],
})
export class RecommendationModule {}
