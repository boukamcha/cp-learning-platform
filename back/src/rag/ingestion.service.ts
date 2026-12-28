import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import { DataSource, Repository } from 'typeorm';
import { Resource } from '../roadmap/entities/resource.entity';
import { Embedder } from './embedder';
import { ResourceChunk } from './resource-chunk.entity';
import { chunkText, htmlToText } from './text';

const CONCURRENT_SITES = 6;
const MIN_TEXT_LENGTH = 300;
// Only a guard against runaway pages: the longest tutorials need about 100
const MAX_CHUNKS_PER_RESOURCE = 200;
const VIDEO_HOSTS = /(^|\.)(youtube\.com|youtu\.be)$/;

export interface IngestionReport {
  resources: number;
  /** Resources whose page text was indexed. */
  fullText: number;
  /** Videos and unreachable pages, indexed by title and topic only. */
  titleOnly: string[];
  chunks: number;
}

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    @InjectRepository(Resource)
    private readonly resourceRepo: Repository<Resource>,
    private readonly dataSource: DataSource,
    private readonly embedder: Embedder,
  ) {}

  /** Rebuilds the index of every roadmap resource. */
  async ingestAll(): Promise<IngestionReport> {
    const resources = await this.resourceRepo.find({ relations: ['topic'] });

    // One request at a time per site, several sites at once
    const bySite = new Map<string, Resource[]>();
    for (const resource of resources) {
      const site = URL.canParse(resource.link)
        ? new URL(resource.link).hostname
        : '';
      bySite.set(site, [...(bySite.get(site) ?? []), resource]);
    }
    const texts = new Map<number, string | null>();
    const sites = [...bySite.values()].sort((a, b) => b.length - a.length);
    await Promise.all(
      Array.from({ length: CONCURRENT_SITES }, async () => {
        for (let site = sites.shift(); site; site = sites.shift()) {
          for (const resource of site) {
            texts.set(resource.id, await this.fetchText(resource.link));
          }
        }
      }),
    );

    const report: IngestionReport = {
      resources: resources.length,
      fullText: 0,
      titleOnly: [],
      chunks: 0,
    };
    for (const resource of resources) {
      const text = texts.get(resource.id);
      const passages = text
        ? chunkText(text).slice(0, MAX_CHUNKS_PER_RESOURCE)
        : [`${resource.title.trim()}. ${resource.topic.description}`];
      if (text) report.fullText++;
      else report.titleOnly.push(resource.link);

      // The title and topic give a passage context it often lacks by itself
      const heading = `${resource.topic.name.trim()} - ${resource.title.trim()}`;
      const embeddings = await this.embedder.embed(
        passages.map((passage) => `${heading}\n${passage}`),
      );
      await this.dataSource.transaction(async (manager) => {
        await manager.delete(ResourceChunk, { resourceId: resource.id });
        await manager.insert(
          ResourceChunk,
          passages.map((passage, position) => ({
            resourceId: resource.id,
            position,
            text: passage,
            embedding: embeddings[position],
          })),
        );
      });
      report.chunks += passages.length;
    }
    return report;
  }

  /** Page text, or null if there is none worth indexing. */
  private async fetchText(link: string): Promise<string | null> {
    if (!URL.canParse(link) || VIDEO_HOSTS.test(new URL(link).hostname)) {
      return null;
    }
    try {
      const { data, headers } = await axios.get<string>(link, {
        timeout: 15_000,
        maxContentLength: 5 * 1024 * 1024,
        responseType: 'text',
        headers: {
          'User-Agent': 'cp-learning-platform/1.0',
          Accept: 'text/html',
        },
      });
      if (!String(headers['content-type']).includes('html')) return null;
      const text = htmlToText(data);
      return text.length >= MIN_TEXT_LENGTH ? text : null;
    } catch (error) {
      this.logger.warn(`Could not fetch ${link}: ${error.message}`);
      return null;
    }
  }
}
