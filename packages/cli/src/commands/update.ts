import * as p from '@clack/prompts';
import kleur from 'kleur';
import fs from 'node:fs';
import path from 'node:path';

import { api, collectNpmDependencies, resolveTree } from '@nachui/registry-client';

import { reportError, UserError } from '../lib/errors.js';
import { planFiles, writeFileSafely } from '../lib/files.js';
import { splitSlug } from '../lib/layout.js';
import {
  confirmOrCancel,
  ensurePackages,
  loadConfigOrExit,
  reportWrites,
  writePlannedFiles,
} from '../lib/prompts.js';
import { withSpinner } from '../lib/spinner.js';
import { ISSUES_URL, plural } from '../lib/text.js';

export interface UpdateOptions {
  yes?: boolean;
}

export async function updateCommand(slug: string, options: UpdateOptions = {}) {
  const cwd = process.cwd();
  const config = loadConfigOrExit(cwd);
  if (!config) return;

  const saved: string[] = [];
  const again = kleur.cyan(`npx nachui update ${slug}`);

  try {
    const { name } = splitSlug(slug);

    const items = await withSpinner(
      {
        start: `Getting the latest ${kleur.cyan(slug)}…`,
        success: (found) => `Found ${plural(found.length, 'file', 'files')}.`,
        failure: `Couldn't get ${slug}.`,
      },
      () => resolveTree([slug], (value) => api.getComponent(value)),
    );

    const [root, ...dependencies] = planFiles(items, cwd, config.baseDir);
    if (!root) {
      throw new UserError(
        `The registry sent nothing for ${slug}. Try again in a few minutes, or report it at ${ISSUES_URL}.`,
      );
    }

    if (root.state === 'create') {
      p.log.error(kleur.red(`${slug} isn't in your project: there is no ${root.relativePath}.`));
      const legacy = path.join(cwd, config.baseDir, 'components', 'ui', `${name}.tsx`);
      if (fs.existsSync(legacy)) {
        p.log.info(
          `nachui 2.0 added it at ${path.relative(cwd, legacy)}. Move it to ${root.relativePath} and run ${again} again.`,
        );
      } else {
        p.log.info(`Add it with ${kleur.cyan(`npx nachui add ${root.item.slug}`)}.`);
      }
      process.exitCode = 1;
      return;
    }

    let replacedRoot = false;
    if (root.state === 'unchanged') {
      p.log.info(`${root.relativePath} is already up to date.`);
    } else {
      const replace =
        options.yes ||
        (await confirmOrCancel(
          `Replace ${kleur.bold(root.relativePath)} with the latest version? Your changes to it will be ${kleur.red('lost')}.`,
          false,
        ));

      if (!replace) {
        p.outro(kleur.yellow(`Nothing was changed. ${root.relativePath} kept your changes.`));
        return;
      }
      writeFileSafely(root.absolutePath, root.item.code);
      saved.push(root.relativePath);
      replacedRoot = true;
      p.log.success(`Updated ${root.relativePath}.`);
    }

    const changed = dependencies.filter((file) => file.state === 'conflict');
    let replaceShared = false;
    if (changed.length > 0 && !options.yes) {
      const files = changed.map((f) => `  ${f.relativePath}`).join('\n');
      replaceShared = await confirmOrCancel(
        `Also replace ${plural(changed.length, 'shared file', 'shared files')} you changed? Other components use ${changed.length === 1 ? 'it' : 'them'} too.\n${files}`,
        false,
      );
    }

    const summary = await writePlannedFiles(dependencies, { overwrite: replaceShared, yes: true });
    saved.push(...summary.written);
    reportWrites(
      summary,
      (kept) =>
        `To replace ${kept === 1 ? 'it' : 'them'}, run ${again} again${options.yes ? ' without --yes' : ''} and select Yes.`,
    );

    await ensurePackages(collectNpmDependencies(items), { yes: options.yes, cwd });

    if (replacedRoot || summary.written.length > 0) p.outro(`Updated ${slug}.`);
    else if (summary.skipped.length > 0) p.outro('Nothing was updated.');
    else p.outro(`${slug} is already up to date.`);
  } catch (error) {
    reportError(error, saved);
  }
}
