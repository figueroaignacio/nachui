import * as p from '@clack/prompts';
import kleur from 'kleur';

import { ConfigError, readConfig, type NachuiConfig } from './config.js';
import { CancelledError } from './errors.js';
import { writeFileSafely, type PlannedFile } from './files.js';
import {
  detectPackageManager,
  installCommand,
  installPackages,
  missingPackages,
  partitionPackageSpecs,
} from './package-manager.js';
import { formatList, plural } from './text.js';

/** Asks a yes/no question; a cancelled prompt (Ctrl+C) aborts the command. */
export async function confirmOrCancel(message: string, initialValue: boolean): Promise<boolean> {
  const answer = await p.confirm({ message, initialValue });
  if (p.isCancel(answer)) throw new CancelledError();
  return answer;
}

export function loadConfigOrExit(cwd: string): NachuiConfig | null {
  try {
    const config = readConfig(cwd);
    if (!config) {
      p.log.error(
        kleur.red(
          `There is no nachui.json in this folder. Run ${kleur.cyan('npx nachui init')} first, from your project's root.`,
        ),
      );
      process.exitCode = 1;
    }
    return config;
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    p.log.error(kleur.red(error.message));
    process.exitCode = 1;
    return null;
  }
}

export interface WriteOptions {
  overwrite?: boolean;
  yes?: boolean;
}

export interface WriteSummary {
  written: string[];
  unchanged: string[];
  skipped: string[];
}

/**
 * Writes the planned files. A file that differs from the registry is only
 * replaced with `--overwrite` or an explicit yes; `--yes` alone keeps it.
 */
export async function writePlannedFiles(
  plan: PlannedFile[],
  options: WriteOptions,
): Promise<WriteSummary> {
  const summary: WriteSummary = { written: [], unchanged: [], skipped: [] };

  try {
    for (const file of plan) {
      if (file.state === 'unchanged') {
        summary.unchanged.push(file.relativePath);
        continue;
      }

      if (file.state === 'conflict') {
        const replace =
          options.overwrite ||
          (!options.yes &&
            (await confirmOrCancel(
              `${kleur.yellow(file.relativePath)} is different from the registry version. Replace it?`,
              false,
            )));

        if (!replace) {
          summary.skipped.push(file.relativePath);
          continue;
        }
      }

      writeFileSafely(file.absolutePath, file.item.code);
      summary.written.push(file.relativePath);
    }
  } catch (error) {
    if (error instanceof CancelledError) error.saved.push(...summary.written);
    throw error;
  }

  return summary;
}

/**
 * Lists what happened to each file. `howToReplace` gets the number of kept
 * files and says how to replace them with the command that was run.
 */
export function reportWrites(summary: WriteSummary, howToReplace: (count: number) => string): void {
  const lines = [
    ...summary.written.map((f) => `${kleur.green('+')} ${f}`),
    ...summary.unchanged.map((f) => `${kleur.gray('=')} ${f} ${kleur.gray('(up to date)')}`),
    ...summary.skipped.map((f) => `${kleur.yellow('!')} ${f} ${kleur.gray('(kept your version)')}`),
  ];
  if (lines.length > 0) p.note(lines.join('\n'), 'Files');

  const kept = summary.skipped.length;
  if (kept > 0) {
    p.log.warn(`${plural(kept, 'file', 'files')} kept your changes. ${howToReplace(kept)}`);
  }
}

/**
 * Checks the npm packages the installed files import and offers to install
 * the missing ones. Names that are not plain npm packages are never run.
 */
export async function ensurePackages(
  specs: string[],
  options: { yes?: boolean; cwd: string },
): Promise<void> {
  const { valid, invalid } = partitionPackageSpecs(specs);

  if (invalid.length > 0) {
    p.log.warn(
      `Skipped ${plural(invalid.length, 'npm package', 'npm packages')} with a name that isn't valid: ${invalid.join(', ')}.`,
    );
  }

  const missing = missingPackages(valid, options.cwd);
  if (missing.length === 0) {
    if (valid.length > 0) {
      p.log.info(
        kleur.green(`${formatList(valid)} ${valid.length === 1 ? 'is' : 'are'} already installed.`),
      );
    }
    return;
  }

  const names = formatList(missing);
  const manager = detectPackageManager(options.cwd);
  const command = installCommand(manager, missing);
  const install =
    options.yes || (await confirmOrCancel(`Install ${kleur.yellow(names)} with ${manager}?`, true));

  if (!install) {
    p.log.info(
      `Install ${missing.length === 1 ? 'it' : 'them'} later with ${kleur.cyan(command)}.`,
    );
    return;
  }

  try {
    installPackages(missing, options.cwd);
    p.log.success(kleur.green(`Installed ${names}.`));
  } catch (error) {
    const notFound = (error as { code?: unknown } | null)?.code === 'ENOENT';
    p.log.error(
      notFound
        ? `${manager} isn't installed, or it isn't on your PATH, so ${names} ${missing.length === 1 ? 'was' : 'were'} not installed.`
        : `${manager} couldn't install ${names}. Its output is above.`,
    );
    p.log.info(
      `Your files are saved. Install ${missing.length === 1 ? 'it' : 'them'} with ${kleur.cyan(command)} once that's fixed.`,
    );
    process.exitCode = 1;
  }
}
