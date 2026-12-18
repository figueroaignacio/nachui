import { Module } from '@nestjs/common';
import { RagRepository } from './rag.repository';
import { RagService } from './rag.service';

@Module({
  providers: [RagService, RagRepository],
  exports: [RagService],
})
export class RagModule {}
