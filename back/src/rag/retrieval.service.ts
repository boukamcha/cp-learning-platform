import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResourceChunk } from './resource-chunk.entity';
import { Embedder } from './embedder';

export interface Passage {
  resourceId: number;
  title: string;
  url: string;
  topic: string;
  text: string;
  score: number;
}

const MIN_SCORE = 0.3;

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA && normB ? dot / Math.sqrt(normA * normB) : 0;
}

@Injectable()
export class RetrievalService {
  private index?: { version: string; chunks: ResourceChunk[] };

  constructor(
    @InjectRepository(ResourceChunk)
    private readonly chunkRepo: Repository<ResourceChunk>,
    private readonly embedder: Embedder,
  ) {}

  /**
   * The `limit` most relevant resources, each with its best passage. Returns
   * nothing if no passage is close enough to the question.
   */
  async search(
    query: string,
    limit = 4,
    minScore = MIN_SCORE,
  ): Promise<Passage[]> {
    const chunks = await this.loadIndex();
    if (chunks.length === 0) return [];
    const [vector] = await this.embedder.embed([query]);

    const best = new Map<number, { chunk: ResourceChunk; score: number }>();
    for (const chunk of chunks) {
      const score = cosineSimilarity(vector, chunk.embedding);
      if (score < minScore) continue;
      const previous = best.get(chunk.resourceId);
      if (!previous || score > previous.score) {
        best.set(chunk.resourceId, { chunk, score });
      }
    }

    return [...best.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ chunk, score }) => ({
        resourceId: chunk.resourceId,
        title: chunk.resource.title.trim(),
        url: chunk.resource.link,
        topic: chunk.resource.topic.name.trim(),
        text: chunk.text,
        score,
      }));
  }

  /** Kept in memory, and reloaded when an ingestion has changed the table. */
  private async loadIndex(): Promise<ResourceChunk[]> {
    const { version } = (await this.chunkRepo
      .createQueryBuilder('chunk')
      .select(`COUNT(*) || ':' || COALESCE(MAX(chunk.id), 0)`, 'version')
      .getRawOne()) as { version: string };
    if (this.index?.version !== version) {
      const chunks = await this.chunkRepo.find({
        relations: { resource: { topic: true } },
      });
      this.index = { version, chunks };
    }
    return this.index.chunks;
  }
}
