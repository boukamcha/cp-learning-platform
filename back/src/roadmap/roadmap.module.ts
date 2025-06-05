// roadmap.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Level } from './entities/level.entity';
import { Topic } from './entities/topic.entity';
import { Problem } from './entities/problem.entity';
import { Resource } from './entities/resource.entity';
import { RoadmapService } from './roadmap.service';
import { RoadmapController } from './roadmap.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Level, Topic, Problem, Resource])],
  controllers: [RoadmapController],
  providers: [RoadmapService],
  exports: [RoadmapService],
})
export class RoadmapModule {}
