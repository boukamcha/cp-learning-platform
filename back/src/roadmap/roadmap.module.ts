// roadmap.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Level } from './entities/level.entity';
import { Topic } from './entities/topic.entity';
import { Problem } from './entities/problem.entity';
import { Resource } from './entities/resource.entity';
import { RoadmapService } from './roadmap.service';
import { RoadmapController } from './roadmap.controller';
import { JwtModule } from '@nestjs/jwt';
import { UserProgressModule } from 'src/progress/progress.module';
import { forwardRef } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Level, Topic, Problem, Resource]),JwtModule,forwardRef(() => UserProgressModule),AuthModule],
  controllers: [RoadmapController],
  providers: [RoadmapService],
  exports: [RoadmapService],
})
export class RoadmapModule {}
