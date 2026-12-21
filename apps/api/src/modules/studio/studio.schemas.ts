import { z } from 'zod';
import { isBranchName, isRepoName } from '../github/github.client';
import { normalizeBaseDir } from './usage';

const NAME_MESSAGE = 'Enter a name of 1 to 80 characters.';
const VERSION_MESSAGE = 'Choose a version of this project.';
const REPO_MESSAGE = 'Choose a repository like owner/name.';
const BRANCH_MESSAGE = 'Enter the branch to merge into.';
const BASE_DIR_MESSAGE = 'Enter a folder like src or app/src.';

function body<Shape extends z.ZodRawShape>(shape: Shape) {
  return z.preprocess((value) => value ?? {}, z.object(shape));
}

export const baseDirSchema = z
  .unknown()
  .optional()
  .transform((value, context) => {
    const baseDir = normalizeBaseDir(value);
    if (baseDir !== null) return baseDir;
    context.addIssue({ code: 'custom', message: BASE_DIR_MESSAGE });
    return z.NEVER;
  });

export const createProjectSchema = body({
  prompt: z
    .string()
    .catch('')
    .transform((prompt) => prompt.slice(0, 500)),
});

export const renameSchema = body({
  name: z
    .string(NAME_MESSAGE)
    .transform((name) => name.replace(/\s+/g, ' ').trim())
    .pipe(z.string().min(1, NAME_MESSAGE).max(80, NAME_MESSAGE)),
});

export const restoreSchema = body({
  version: z.coerce.number(VERSION_MESSAGE).int(VERSION_MESSAGE),
});

export const chatSchema = body({
  message: z.unknown(),
  model: z.enum(['flash', 'pro']).catch('flash'),
});

export const pullRequestSchema = body({
  repo: z.string(REPO_MESSAGE).trim().refine(isRepoName, REPO_MESSAGE),
  base: z.string(BRANCH_MESSAGE).trim().refine(isBranchName, BRANCH_MESSAGE),
  baseDir: baseDirSchema,
});

export type ChatInput = z.infer<typeof chatSchema>;
export type PullRequestInput = z.infer<typeof pullRequestSchema>;
