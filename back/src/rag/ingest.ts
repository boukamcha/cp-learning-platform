import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { IngestionService } from './ingestion.service';

async function run() {
  process.env.BACKGROUND_JOBS = 'off';
  const app = await NestFactory.createApplicationContext(AppModule);
  const report = await app.get(IngestionService).ingestAll();
  console.log(JSON.stringify(report, null, 2));
  if (report.resources === 0) {
    console.log('No resources found: run "npm run seed:roadmap" first');
  }
  await app.close();
}
void run();
