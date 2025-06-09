import { Controller, Post, Body, BadRequestException, Req, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JWTAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('coach')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @UseGuards(JWTAuthGuard)
  @Post('chat')
  async handleChat(
    @Body() body: {message: string },
    @Req() req
  ) {
    console.log(req.user);

    if (!req.user.codeforcesHandle) {
      throw new BadRequestException('Codeforces handle is required');
    }

    if (!body.message) {
      throw new BadRequestException('Message cannot be empty');
    }

    try {
      return await this.chatService.chat(req.user.codeforcesHandle, body.message);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(JWTAuthGuard)
  @Post('advice')
  async getAdvice(
  @Req() req) {
    if (!req.user.codeforcesHandle) {
      throw new BadRequestException('Codeforces handle is required');
    }

    try {
      return await this.chatService.getAdvice(req.user.codeforcesHandle);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}