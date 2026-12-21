import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { createStudioAgent, type StudioAgentDeps, type StudioAgentUIMessage } from '@nachui/ai';
import {
  catalogPath,
  catalogSlug,
  checkProject,
  installPath,
  parseStudioUserMessage,
  projectCatalogImports,
  projectNameFromPrompt,
  STUDIO_MESSAGE_LIMITS,
  StudioWorkspace,
  type StudioDiagnostic,
} from '@nachui/ai/studio-core';
import type { StudioFiles, StudioProject, StudioUser } from '@nachui/db';
import { pipeAgentUIStreamToResponse } from 'ai';
import type { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { STUDIO_CONFIG, type MaybeStudioConfig } from '../auth/studio-config';
import {
  chatErrorMessage,
  classifyChatError,
  formatChatError,
  isAbortError,
} from '../chat/chat-error';
import { GithubClient, GithubError } from '../github/github.client';
import { RagService } from '../rag/rag.service';
import { RegistryRepository } from '../registry/registry.repository';
import { CatalogService } from './catalog.service';
import type { ChatInput, PullRequestInput } from './studio.schemas';
import { StudioRepository } from './studio.repository';
import { branchSlug, isUuid, nextUtcMidnight, utcDay } from './usage';

export type ExportFile = { path: string; kind: 'screen' | 'nachui'; slug?: string };

export type ExportPlan = {
  command: string | null;
  items: string[];
  files: ExportFile[];
};

function describeDiagnostic(diagnostic: StudioDiagnostic | undefined): string | null {
  if (!diagnostic) return null;
  return `${diagnostic.file}${diagnostic.line ? `:${diagnostic.line}` : ''} ${diagnostic.message}`;
}

export const MESSAGE_TOO_LONG = `Messages can be up to ${STUDIO_MESSAGE_LIMITS.maxChars.toLocaleString('en-US')} characters. Shorten yours and send it again.`;
export const MESSAGE_UNREADABLE =
  "Studio couldn't read that message. Reload the page and send it again.";

export function threadBefore<T>(thread: T[], messageId: string): T[] {
  const index = thread.findIndex(
    (message) =>
      typeof message === 'object' &&
      message !== null &&
      (message as { id?: unknown }).id === messageId,
  );
  return index === -1 ? thread : thread.slice(0, index);
}

function promptText(message: { parts: Array<{ text: string }> }): string {
  return message.parts
    .map((part) => part.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

@Injectable()
export class StudioService {
  private readonly logger = new Logger(StudioService.name);
  private readonly deps: StudioAgentDeps;

  constructor(
    @Inject(STUDIO_CONFIG) private readonly config: MaybeStudioConfig,
    private readonly repository: StudioRepository,
    private readonly catalog: CatalogService,
    private readonly auth: AuthService,
    private readonly github: GithubClient,
    rag: RagService,
    registry: RegistryRepository,
  ) {
    this.deps = {
      searchKnowledgeBase: ({ query, locale, topK }) => rag.search(query, locale, topK),
      getComponent: (name) => Promise.resolve(registry.resolve(name)),
      listCatalog: () => Promise.resolve(catalog.listImportPaths()),
      getCatalogSource: (dir, name) => Promise.resolve(catalog.source(dir, name)),
    };
  }

  private get dailyLimit(): number {
    return this.config?.dailyLimit ?? 0;
  }

  async usage(user: StudioUser) {
    const { generations, tokens } = await this.repository.usage(user.id, utcDay());
    return {
      used: generations,
      limit: this.dailyLimit,
      tokens,
      resetsAt: nextUtcMidnight().toISOString(),
    };
  }

  listProjects(user: StudioUser) {
    return this.repository.listProjects(user.id);
  }

  async createProject(user: StudioUser, prompt: string) {
    const name = projectNameFromPrompt(prompt);
    const project = await this.repository.createProject(user.id, name);
    return { id: project.id, name: project.name };
  }

  private async requireProject(user: StudioUser, id: string): Promise<StudioProject> {
    const project = isUuid(id) ? await this.repository.findProject(user.id, id) : null;
    if (!project) throw new NotFoundException('Project not found.');
    return project;
  }

  private async currentFiles(project: StudioProject): Promise<StudioFiles> {
    if (project.currentVersion === 0) return {};
    const version = await this.repository.findVersion(project.id, project.currentVersion);
    return version?.files ?? {};
  }

  async project(user: StudioUser, id: string) {
    const project = await this.requireProject(user, id);
    const [files, versions, messages] = await Promise.all([
      this.currentFiles(project),
      this.repository.listVersions(project.id),
      this.repository.getThread(project.id),
    ]);
    return {
      id: project.id,
      name: project.name,
      version: project.currentVersion,
      lastError: project.lastError,
      pullRequestUrl: project.pullRequestUrl,
      updatedAt: project.updatedAt,
      files,
      versions,
      messages,
    };
  }

  async rename(user: StudioUser, id: string, name: string) {
    const project = await this.requireProject(user, id);
    await this.repository.renameProject(project.id, name);
    return { id: project.id, name };
  }

  async remove(user: StudioUser, id: string) {
    const project = await this.requireProject(user, id);
    await this.repository.deleteProject(project.id);
  }

  async restore(user: StudioUser, id: string, number: number) {
    const project = await this.requireProject(user, id);
    const version = await this.repository.findVersion(project.id, number);
    if (!version) throw new NotFoundException("That version wasn't found.");

    const check = await checkProject(version.files, this.deps.getCatalogSource);
    const created = await this.repository.addVersion({
      projectId: project.id,
      files: version.files,
      summary: `Restored v${version.number}`,
      messageId: null,
      lastError: describeDiagnostic(check.diagnostics[0]),
    });
    return { version: created };
  }

  async streamChat(
    user: StudioUser,
    id: string,
    input: ChatInput,
    res: Response,
    abortSignal: AbortSignal,
  ): Promise<void> {
    const project = await this.requireProject(user, id);
    const parsed = parseStudioUserMessage(input.message);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.reason === 'too_long' ? MESSAGE_TOO_LONG : MESSAGE_UNREADABLE,
      );
    }

    const day = utcDay();
    const { generations } = await this.repository.usage(user.id, day);
    if (generations >= this.dailyLimit) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'limit',
          message: `You've used all ${this.dailyLimit} generations for today.`,
          limit: this.dailyLimit,
          resetsAt: nextUtcMidnight().toISOString(),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const [files, thread] = await Promise.all([
      this.currentFiles(project),
      this.repository.getThread(project.id),
    ]);
    const workspace = new StudioWorkspace(files);
    const agent = createStudioAgent({
      deps: this.deps,
      workspace,
      model: input.model,
    });
    const uiMessages = [
      ...threadBefore(thread, parsed.message.id),
      parsed.message,
    ] as StudioAgentUIMessage[];
    let tokens = 0;

    await this.repository.addGeneration(user.id, day);

    await pipeAgentUIStreamToResponse({
      response: res,
      agent,
      uiMessages,
      originalMessages: uiMessages,
      generateMessageId: randomUUID,
      abortSignal,
      onStepEnd: ({ usage }) => {
        tokens += usage?.totalTokens ?? 0;
      },
      onEnd: async ({ messages, responseMessage }) => {
        try {
          await this.repository.saveThread(project.id, messages);
          if (workspace.changed) {
            const snapshot = workspace.snapshot();
            const check = await checkProject(snapshot, this.deps.getCatalogSource);
            await this.repository.addVersion({
              projectId: project.id,
              files: snapshot,
              summary: promptText(parsed.message).slice(0, 140),
              messageId: responseMessage.id,
              lastError: describeDiagnostic(check.diagnostics[0]),
            });
          } else {
            await this.repository.touchProject(project.id);
          }
          await this.repository.addTokens(user.id, day, tokens);
        } catch (error) {
          this.logger.error(`Could not save the turn of ${project.id}`, error as Error);
        }
      },
      onError: (error: unknown) => {
        if (isAbortError(error)) return formatChatError('aborted', chatErrorMessage('aborted'));
        const code = classifyChatError(error);
        this.logger.error(`Studio stream error [${code}]`, error as Error);
        return formatChatError(code, chatErrorMessage(code));
      },
    });
  }

  async exportPlan(user: StudioUser, id: string, baseDir: string): Promise<ExportPlan> {
    const project = await this.requireProject(user, id);
    const files = await this.currentFiles(project);
    return this.planFor(files, baseDir);
  }

  private planFor(files: StudioFiles, baseDir: string): ExportPlan {
    const direct = projectCatalogImports(files).map(({ dir, name }) => catalogSlug(dir, name));
    const items = this.catalog.closure(direct);
    const join = (path: string) => [baseDir, path].filter(Boolean).join('/');
    return {
      command: direct.length > 0 ? `npx nachui add ${direct.join(' ')}` : null,
      items,
      files: [
        ...Object.keys(files).map((path) => ({ path: join(path), kind: 'screen' as const })),
        ...items.map((slug) => ({
          path: installPath(slug, baseDir),
          kind: 'nachui' as const,
          slug,
        })),
      ],
    };
  }

  async repos(user: StudioUser) {
    const token = this.auth.repoToken(user);
    if (!token)
      throw new ConflictException({
        error: 'repo_access',
        message: 'Connect repositories to choose one.',
      });
    try {
      return await this.github.listRepos(token);
    } catch (error) {
      throw this.githubFailure(error);
    }
  }

  async openPullRequest(user: StudioUser, id: string, { repo, base, baseDir }: PullRequestInput) {
    const project = await this.requireProject(user, id);
    if (project.lastError) {
      throw new ConflictException({
        error: 'broken',
        message: 'This version has errors. Fix them before opening a pull request.',
      });
    }
    const token = this.auth.repoToken(user);
    if (!token)
      throw new ConflictException({
        error: 'repo_access',
        message: 'Connect repositories to open a pull request.',
      });

    const files = await this.currentFiles(project);
    if (Object.keys(files).length === 0)
      throw new ConflictException('This project has no files to export yet.');
    const plan = this.planFor(files, baseDir);

    try {
      const tree: Array<{ path: string; content: string }> = [];
      const skipped: string[] = [];
      const join = (path: string) => [baseDir, path].filter(Boolean).join('/');
      for (const [path, content] of Object.entries(files)) tree.push({ path: join(path), content });
      for (const file of plan.files) {
        if (file.kind !== 'nachui' || !file.slug) continue;
        if (await this.github.fileExists(token, repo, file.path, base)) {
          skipped.push(file.path);
          continue;
        }
        const importPath = catalogPath(file.slug);
        const [dir, name] = importPath ? importPath.split('/') : [];
        const code = dir && name ? this.catalog.source(dir, name) : null;
        if (code) tree.push({ path: file.path, content: code });
      }

      const title = `Add ${project.name} from NachUI Studio`;
      const lines = [
        `Generated in NachUI Studio, version ${project.currentVersion}.`,
        '',
        ...tree.map((file) => `- \`${file.path}\``),
        ...(skipped.length > 0
          ? [
              '',
              'Already in the repository, left as they are:',
              ...skipped.map((path) => `- \`${path}\``),
            ]
          : []),
      ];
      const result = await this.github.openPullRequest(token, {
        repo,
        base,
        branch: `studio/${branchSlug(project.name)}-v${project.currentVersion}`,
        title,
        body: lines.join('\n'),
        files: tree,
      });
      await this.repository.setPullRequest(project.id, result.url);
      return { url: result.url, branch: result.branch, skipped };
    } catch (error) {
      throw this.githubFailure(error);
    }
  }

  private githubFailure(error: unknown): HttpException {
    if (error instanceof GithubError) {
      if (error.status === 401 || error.status === 403) {
        return new ConflictException({
          error: 'repo_access',
          message: "GitHub didn't accept the request. Connect repositories again.",
        });
      }
      if (error.status === 404) {
        return new BadRequestException(
          "That repository or branch wasn't found. Check the names and try again.",
        );
      }
      this.logger.error(`GitHub answered ${error.status}: ${error.message}`);
      return new HttpException(
        "GitHub didn't answer. Your settings are kept. Try again in a few minutes.",
        HttpStatus.BAD_GATEWAY,
      );
    }
    if (error instanceof HttpException) return error;
    this.logger.error('GitHub export failed', error as Error);
    return new HttpException(
      "The pull request wasn't opened. Your settings are kept. Try again in a few minutes.",
      HttpStatus.BAD_GATEWAY,
    );
  }
}
