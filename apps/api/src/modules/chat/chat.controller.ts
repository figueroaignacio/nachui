import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post()
  async chat(@Body('messages') input: unknown, @Res() res: Response, @Req() req: Request) {
    const messages = await this.chatService.validateMessages(input);

    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    await this.chatService.streamChat(messages, res, abortController.signal);
  }
}
