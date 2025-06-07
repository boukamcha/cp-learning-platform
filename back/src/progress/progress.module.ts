import { Module } from '@nestjs/common';
import { UserProgressController } from './progress.controller';
import { UserProgressService } from './progress.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserCompletedProblem } from './entities/user-completed-problem.entity';
import { UserCompletedTopic } from './entities/user-completed-topic.entity';
import { RoadmapModule } from '../roadmap/roadmap.module';
import { AuthModule } from '../auth/auth.module';
import { JwtModule } from '@nestjs/jwt';


@Module({
  imports: [TypeOrmModule.forFeature([UserCompletedProblem,UserCompletedTopic]),RoadmapModule,AuthModule,JwtModule],
  providers: [UserProgressService],
  controllers: [UserProgressController],
  exports: [UserProgressService],
})
export class UserProgressModule {}
