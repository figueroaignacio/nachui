import * as p from '@clack/prompts';
import kleur from 'kleur';
import fs from 'node:fs';

import { reportError } from '../lib/errors.js';
import { candidateFiles, resolveInside } from '../lib/layout.js';
import { confirmOrCancel, loadConfigOrExit } from '../lib/prompts.js';

export interface RemoveOptions {
  yes?: boolean;
}

export async function removeCommand(slug: string, options: RemoveOptions = {}) {
  const cwd = process.cwd();
  const config = loadConfigOrExit(cwd);
  if (!config) return;

  try {
    const candidates = candidateFiles(slug, config.baseDir);
    const found = candidates.filter((file) => fs.existsSync(resolveInside(cwd, file.path)));

    if (found.length === 0) {
      p.log.error(
        kleur.red(
          `${slug} isn't in your project. NachUI looked for:\n${candidates.map((file) => file.path).join('\n')}`,
        ),
      );
      process.exitCode = 1;
      return;
    }

    if (found.length > 1) {
      const [first] = found as [(typeof found)[number]];
      p.log.error(
        kleur.red(
          `${slug} is in more than one place:\n${found.map((file) => `${file.slug}  ${file.path}`).join('\n')}\nUse the full name, like ${kleur.cyan(`npx nachui remove ${first.slug}`)}.`,
        ),
      );
      process.exitCode = 1;
      return;
    }

    const [{ path: file }] = found as [(typeof found)[number]];
    const confirmed =
      options.yes ||
      (await confirmOrCancel(`Delete ${kleur.red(file)}? This cannot be undone.`, false));

    if (!confirmed) {
      p.outro(kleur.gray('Nothing was deleted.'));
      return;
    }

    fs.rmSync(resolveInside(cwd, file));
    p.log.info('Kept the shared files it used, like lib/cn.ts. Other components may need them.');
    p.outro(`Deleted ${slug} (${file}).`);
  } catch (error) {
    reportError(error);
  }
}
