import { Module } from '@nestjs/common';
import { CodeforcesClient } from './codeforces.client';

@Module({ providers: [CodeforcesClient], exports: [CodeforcesClient] })
export class CodeforcesModule {}
