import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { AuthModule } from '../auth/auth.module';
import { RagModule } from '../rag/rag.module';
import { RecommendationModule } from '../recommendation/recommendation.module';

@Module({
  imports: [HttpModule, JwtModule, AuthModule, RagModule, RecommendationModule],
  providers: [ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
