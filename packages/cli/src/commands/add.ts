import * as p from '@clack/prompts';
import kleur from 'kleur';

import { api, collectNpmDependencies, resolveTree } from '@nachui/registry-client';

import { reportError } from '../lib/errors.js';
import { planFiles } from '../lib/files.js';
import { splitSlug } from '../lib/layout.js';
import {
  ensurePackages,
  loadConfigOrExit,
  reportWrites,
  writePlannedFiles,
  type WriteSummary,
} from '../lib/prompts.js';
import { withSpinner } from '../lib/spinner.js';
import { formatList, plural } from '../lib/text.js';

export interface AddOptions {
  overwrite?: boolean;
  yes?: boolean;
}

export function addOutro(names: string, count: number, summary: WriteSummary): string {
  if (summary.written.length > 0) return `Added ${names}.`;
  if (summary.skipped.length > 0) return 'Nothing was added. Your files were kept.';
  return `${names} ${count === 1 ? 'is' : 'are'} already in your project and up to date.`;
}

export async function addCommand(slugs: string[], options: AddOptions = {}) {
  const cwd = process.cwd();
  const config = loadConfigOrExit(cwd);
  if (!config) return;

  const saved: string[] = [];

  try {
    for (const slug of slugs) splitSlug(slug);
    const names = formatList(slugs);

    const items = await withSpinner(
      {
        start: `Getting ${kleur.cyan(names)}…`,
        success: (found) => `Found ${plural(found.length, 'file', 'files')}.`,
        failure: `Couldn't get ${names}.`,
      },
      () => resolveTree(slugs, (slug) => api.getComponent(slug)),
    );

    const plan = planFiles(items, cwd, config.baseDir);
    const summary = await writePlannedFiles(plan, options);
    saved.push(...summary.written);
    reportWrites(
      summary,
      (kept) =>
        `To replace ${kept === 1 ? 'it' : 'them'}, run ${kleur.cyan(`npx nachui add ${slugs.join(' ')}`)} again with --overwrite.`,
    );

    await ensurePackages(collectNpmDependencies(items), { yes: options.yes, cwd });

    p.outro(addOutro(names, slugs.length, summary));
  } catch (error) {
    reportError(error, saved);
  }
}
