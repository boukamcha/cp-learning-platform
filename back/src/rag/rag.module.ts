import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Resource } from '../roadmap/entities/resource.entity';
import { Embedder } from './embedder';
import { IngestionService } from './ingestion.service';
import { ResourceChunk } from './resource-chunk.entity';
import { RetrievalService } from './retrieval.service';

@Module({
  imports: [TypeOrmModule.forFeature([Resource, ResourceChunk])],
  providers: [Embedder, IngestionService, RetrievalService],
  exports: [IngestionService, RetrievalService],
})
export class RagModule {}
