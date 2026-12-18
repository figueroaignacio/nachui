import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsObject } from 'class-validator';
import { CHAT_LIMITS } from '@repo/ai';

export class CreateChatDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(CHAT_LIMITS.maxMessages)
  @IsObject({ each: true })
  messages!: unknown[];
}
