import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { JWTAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('coach')
@UseGuards(JWTAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('chat')
  @HttpCode(200)
  chat(@Body(ValidationPipe) body: ChatMessageDto, @Req() req) {
    return this.chatService.chat(req.user.userId, body.message);
  }

  @Post('advice')
  @HttpCode(200)
  getAdvice(@Req() req) {
    return this.chatService.getAdvice(req.user.userId);
  }
}
