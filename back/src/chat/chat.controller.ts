import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async chat(@Body() body: { handle?: string }) {
    if (!body.handle) throw new BadRequestException('Handle Codeforces requis');
    const reply = await this.chatService.getRecommendations(body.handle);
    return { response: reply };
  }
}
