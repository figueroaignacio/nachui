import * as p from '@clack/prompts';
import kleur from 'kleur';

import { ApiError } from '@repo/registry-client';

import { ConfigError } from './config.js';
import { InvalidSlugError } from './layout.js';
import { formatList, ISSUES_URL, plural } from './text.js';

/** A cancelled prompt (Ctrl+C). `saved` lists what was written before it. */
export class CancelledError extends Error {
  constructor(readonly saved: string[] = []) {
    super('Cancelled.');
  }
}

/** An expected failure whose message already says what to do. */
export class UserError extends Error {}

function cancelMessage(saved: string[]): string {
  if (saved.length === 0) return 'Cancelled. Nothing was changed.';
  if (saved.length === 1) return `Cancelled. ${saved[0]} was already saved.`;
  return `Cancelled. ${plural(saved.length, 'file', 'files')} were already saved: ${formatList(saved)}.`;
}

function systemCode(error: unknown): { code?: string; path?: string } {
  if (typeof error !== 'object' || error === null) return {};
  const { code, path } = error as { code?: unknown; path?: unknown };
  return {
    code: typeof code === 'string' ? code : undefined,
    path: typeof path === 'string' ? path : undefined,
  };
}

function describe(error: unknown): string {
  const known =
    error instanceof UserError ||
    error instanceof ApiError ||
    error instanceof ConfigError ||
    error instanceof InvalidSlugError;
  if (known) return error.message;

  const { code, path } = systemCode(error);
  if (code === 'EACCES' || code === 'EPERM') {
    const target = path ? `to ${path}` : 'to this folder';
    return `NachUI doesn't have permission to write ${target}. Check the folder's permissions, or run the command from a project you own.`;
  }
  if (code === 'ENOSPC') {
    return 'The disk is full, so NachUI could not save the files. Free some space and run the command again.';
  }

  const message = error instanceof Error ? error.message : String(error);
  return `The CLI stopped on an error it didn't expect: ${message}\nIf it happens again, report it at ${ISSUES_URL}.`;
}

/**
 * Prints a failure the user can act on and sets a non-zero exit code.
 * `saved` is what the command wrote before it stopped.
 */
export function reportError(error: unknown, saved: string[] = []): void {
  process.exitCode = 1;

  if (error instanceof CancelledError) {
    p.cancel(cancelMessage([...new Set([...saved, ...error.saved])]));
    return;
  }

  p.log.error(kleur.red(describe(error)));
}
