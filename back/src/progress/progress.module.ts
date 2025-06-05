import { Module } from '@nestjs/common';
import { UserProgressController } from './progress.controller';
import { UserProgressService } from './progress.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserCompletedProblem } from './entities/user-completed-problem.entity';
import { UserCompletedTopic } from './entities/user-completed-topic';
import { RoadmapModule } from 'src/roadmap/roadmap.module';
import { AuthModule } from 'src/auth/auth.module';


@Module({
  imports: [TypeOrmModule.forFeature([UserCompletedProblem,UserCompletedTopic]),RoadmapModule,AuthModule],
  providers: [UserProgressService],
  controllers: [UserProgressController],
  exports: [UserProgressService],
})
export class UserProgressModule {}
