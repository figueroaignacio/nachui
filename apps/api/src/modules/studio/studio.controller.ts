import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { StudioUser } from '@nachui/db';
import type { Request, Response } from 'express';
import { ZodPipe } from '../../common/zod.pipe';
import { CurrentUser, SessionGuard } from '../auth/session.guard';
import {
  baseDirSchema,
  chatSchema,
  createProjectSchema,
  pullRequestSchema,
  renameSchema,
  restoreSchema,
  type ChatInput,
  type PullRequestInput,
} from './studio.schemas';
import { StudioService } from './studio.service';

@Controller('studio')
@UseGuards(SessionGuard)
export class StudioController {
  constructor(private readonly studio: StudioService) {}

  @Get('usage')
  usage(@CurrentUser() user: StudioUser) {
    return this.studio.usage(user);
  }

  @Get('projects')
  list(@CurrentUser() user: StudioUser) {
    return this.studio.listProjects(user);
  }

  @Post('projects')
  create(
    @CurrentUser() user: StudioUser,
    @Body(new ZodPipe(createProjectSchema)) { prompt }: { prompt: string },
  ) {
    return this.studio.createProject(user, prompt);
  }

  @Get('projects/:id')
  project(@CurrentUser() user: StudioUser, @Param('id') id: string) {
    return this.studio.project(user, id);
  }

  @Patch('projects/:id')
  rename(
    @CurrentUser() user: StudioUser,
    @Param('id') id: string,
    @Body(new ZodPipe(renameSchema)) { name }: { name: string },
  ) {
    return this.studio.rename(user, id, name);
  }

  @Delete('projects/:id')
  @HttpCode(204)
  async remove(@CurrentUser() user: StudioUser, @Param('id') id: string) {
    await this.studio.remove(user, id);
  }

  @Post('projects/:id/restore')
  restore(
    @CurrentUser() user: StudioUser,
    @Param('id') id: string,
    @Body(new ZodPipe(restoreSchema)) { version }: { version: number },
  ) {
    return this.studio.restore(user, id, version);
  }

  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post('projects/:id/chat')
  async chat(
    @CurrentUser() user: StudioUser,
    @Param('id') id: string,
    @Body(new ZodPipe(chatSchema)) input: ChatInput,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const abortController = new AbortController();
    req.on('close', () => abortController.abort());
    await this.studio.streamChat(user, id, input, res, abortController.signal);
  }

  @Get('projects/:id/export')
  exportPlan(
    @CurrentUser() user: StudioUser,
    @Param('id') id: string,
    @Query('baseDir', new ZodPipe(baseDirSchema)) baseDir: string,
  ) {
    return this.studio.exportPlan(user, id, baseDir);
  }

  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('projects/:id/pull-request')
  pullRequest(
    @CurrentUser() user: StudioUser,
    @Param('id') id: string,
    @Body(new ZodPipe(pullRequestSchema)) input: PullRequestInput,
  ) {
    return this.studio.openPullRequest(user, id, input);
  }

  @Get('github/repos')
  repos(@CurrentUser() user: StudioUser) {
    return this.studio.repos(user);
  }
}
