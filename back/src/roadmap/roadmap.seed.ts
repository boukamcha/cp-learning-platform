import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { RoadmapService } from './roadmap.service';
import { readFileSync } from 'fs';
import { join } from 'path';


async function bootstrap() {
    process.env.BACKGROUND_JOBS = 'off';
    const app = await NestFactory.createApplicationContext(AppModule);
    const roadmapService = app.get(RoadmapService);

    const roadmapPath = join(__dirname, 'roadmap.json');
    const roadmap = JSON.parse(readFileSync(roadmapPath, 'utf-8'));


    const seeded = await roadmapService.seedFromRoadmap(roadmap);
    console.log(seeded ? 'Roadmap seeding complete' : 'Roadmap already loaded, nothing to do');

    await app.close();
}
bootstrap();
