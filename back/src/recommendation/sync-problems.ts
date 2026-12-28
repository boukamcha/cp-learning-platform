import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { RecommendationService } from './recommendation.service';

async function run() {
  process.env.BACKGROUND_JOBS = 'off';
  const app = await NestFactory.createApplicationContext(AppModule);
  const start = Date.now();
  const count = await app.get(RecommendationService).syncProblems();
  console.log(`Synced ${count} problems in ${Date.now() - start} ms`);
  await app.close();
}
void run();
