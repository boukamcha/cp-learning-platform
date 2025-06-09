import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('coach')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('chat')
  async handleChat(
    @Body() body: { handle: string; message: string }
  ) {
    if (!body.handle) {
      throw new BadRequestException('Codeforces handle is required');
    }
    if (!body.message) {
      throw new BadRequestException('Message cannot be empty');
    }

    try {
      return await this.chatService.chat(body.handle, body.message);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('advice')
  async getAdvice(@Body() body: { handle: string }) {
    if (!body.handle) {
      throw new BadRequestException('Codeforces handle is required');
    }

    try {
      return await this.chatService.getAdvice(body.handle);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}