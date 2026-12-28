import { readFileSync } from 'fs';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { RetrievalService } from '../retrieval.service';

const K = 5;

/**
 * Measures retrieval on hand-written questions, each labelled with the roadmap
 * topics that answer it. A result is relevant if it belongs to one of them.
 *  - hit@k: share of questions with a relevant resource in the first k results
 *  - MRR@5: average of 1/rank of the first relevant resource
 */
async function run() {
  process.env.BACKGROUND_JOBS = 'off';
  const questions: { question: string; topics: string[] }[] = JSON.parse(
    readFileSync(join(__dirname, 'questions.json'), 'utf8'),
  );
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const retrieval = app.get(RetrievalService);
  await retrieval.search('warm up');

  const ranks: number[] = [];
  const times: number[] = [];
  for (const { question, topics } of questions) {
    const start = performance.now();
    const results = await retrieval.search(question, K);
    times.push(performance.now() - start);
    const rank = results.findIndex((r) => topics.includes(r.topic)) + 1;
    ranks.push(rank);
    if (!rank) {
      console.log(
        `MISS ${question}\n  got: ${results.map((r) => r.topic).join(' | ') || 'nothing'}`,
      );
    }
  }

  const hitAt = (k: number) =>
    `${((100 * ranks.filter((r) => r > 0 && r <= k).length) / ranks.length).toFixed(0)}%`;
  const mrr = ranks.reduce((sum, r) => sum + (r ? 1 / r : 0), 0) / ranks.length;
  times.sort((a, b) => a - b);
  console.log({
    questions: questions.length,
    'hit@1': hitAt(1),
    'hit@3': hitAt(3),
    'hit@5': hitAt(5),
    'MRR@5': mrr.toFixed(2),
    'median search ms': Math.round(times[Math.floor(times.length / 2)]),
  });
  await app.close();
}
void run();
