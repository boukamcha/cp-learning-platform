import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { RoadmapService } from './roadmap.service';
import { readFileSync } from 'fs';
import { join } from 'path';


async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const roadmapService = app.get(RoadmapService);

    const roadmapPath = join(__dirname, 'roadmap.json');
    const roadmap = JSON.parse(readFileSync(roadmapPath, 'utf-8'));


    await roadmapService.seedFromRoadmap(roadmap);
    console.log('Roadmap seeding complete');

    await app.close();
}
bootstrap();
