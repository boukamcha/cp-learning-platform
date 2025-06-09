import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { HttpModule, HttpService } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports:[HttpModule,JwtModule,AuthModule],
  providers: [ChatService],
  controllers: [ChatController]
})
export class ChatModule {}
