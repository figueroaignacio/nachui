import * as p from '@clack/prompts';
import kleur from 'kleur';
import fs from 'node:fs';
import path from 'node:path';

import { api } from '@repo/registry-client';

import { CONFIG_FILE, readConfig } from '../lib/config.js';
import { CancelledError, reportError, UserError } from '../lib/errors.js';
import { fileState, writeFileSafely } from '../lib/files.js';
import { installPath, resolveInside } from '../lib/layout.js';
import { confirmOrCancel, ensurePackages } from '../lib/prompts.js';
import { withSpinner } from '../lib/spinner.js';
import { ISSUES_URL, plural } from '../lib/text.js';

export interface InitOptions {
  yes?: boolean;
  theme?: string;
}

const TOKEN_MARKER = '/* NachUI Tokens */';
const TAILWIND_IMPORT = '@import "tailwindcss";';
const CN_DEPENDENCIES = ['clsx', 'tailwind-merge'];

function detectStylesheet(cwd: string): string {
  const exists = (file: string) => fs.existsSync(path.join(cwd, file));
  const hasSrc = exists('src');
  const isNext = ['next.config.mjs', 'next.config.js', 'next.config.ts'].some(exists);

  const candidates = isNext
    ? ['src/app/globals.css', 'app/globals.css', 'src/styles/globals.css', 'styles/globals.css']
    : ['src/index.css', 'src/styles.css', 'src/main.css', 'app/app.css', 'index.css'];

  const fallback = isNext
    ? hasSrc
      ? 'src/app/globals.css'
      : 'app/globals.css'
    : hasSrc
      ? 'src/index.css'
      : 'index.css';

  return candidates.find(exists) ?? fallback;
}

const THEME_LABELS: Record<string, string> = {
  nachui: 'NachUI',
  default: 'Default',
  google: 'Google',
  microsoft: 'Microsoft',
  'mr-robot': 'Mr. Robot',
};

/** The name people know a theme by: `mr-robot` is `Mr. Robot`. */
export function themeLabel(theme: string): string {
  return (
    THEME_LABELS[theme] ??
    theme
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );
}

export async function chooseTheme(
  themes: string[],
  yes: boolean | undefined,
  requested?: string,
): Promise<string> {
  if (requested) {
    if (themes.includes(requested)) return requested;
    throw new UserError(`There is no theme "${requested}". Available: ${themes.join(', ')}.`);
  }
  const fallback = themes.includes('default') ? 'default' : themes[0];
  if (!fallback) {
    throw new UserError(
      `The NachUI registry has no themes right now. Try again in a few minutes, or report it at ${ISSUES_URL}.`,
    );
  }
  if (yes) return fallback;

  const selected = await p.select({
    message: 'Which theme should your project use?',
    options: themes.map((t) => ({ value: t, label: themeLabel(t) })),
    initialValue: fallback,
  });
  if (p.isCancel(selected)) throw new CancelledError();
  return selected;
}

type TokensResult = 'created' | 'replaced-tokens' | 'replaced-styles' | 'appended';

/**
 * Puts the theme tokens into the stylesheet. A second run replaces the
 * previous tokens after the marker. Existing styles are only discarded when
 * the user says so; the default keeps them and appends the tokens.
 */
async function writeTokens(
  cwd: string,
  cssPath: string,
  css: string,
  yes: boolean | undefined,
): Promise<TokensResult> {
  const absolute = resolveInside(cwd, cssPath);
  const tokens = css
    .replace(/@import\s+['"]tailwindcss['"];?\s*\n/g, '')
    .replace(/@source\s+['"][^'"]+['"];?\s*\n/g, '');
  const block = `${TOKEN_MARKER}\n${tokens.trim()}\n`;

  if (!fs.existsSync(absolute)) {
    writeFileSafely(absolute, `${TAILWIND_IMPORT}\n\n${block}`);
    return 'created';
  }

  const content = fs.readFileSync(absolute, 'utf8');
  const hasImport = /@import\s+['"]tailwindcss['"]/.test(content);

  if (content.includes(TOKEN_MARKER)) {
    const before = content.slice(0, content.indexOf(TOKEN_MARKER)).trim();
    const header = hasImport ? before : `${TAILWIND_IMPORT}\n\n${before}`.trim();
    fs.writeFileSync(absolute, `${header}\n\n${block}`);
    return 'replaced-tokens';
  }

  const wipe =
    !yes &&
    (await confirmOrCancel(
      `${cssPath} already has styles. Replace them with the NachUI tokens? If you select No, your styles stay and the tokens go after them.`,
      false,
    ));

  if (wipe) {
    fs.writeFileSync(absolute, `${TAILWIND_IMPORT}\n\n${block}`);
    return 'replaced-styles';
  }

  const prefix = hasImport ? '' : `${TAILWIND_IMPORT}\n\n`;
  fs.writeFileSync(absolute, `${prefix}${content.trim()}\n\n${block}`);
  return 'appended';
}

function stylesLine(result: TokensResult, cssPath: string, label: string): string {
  switch (result) {
    case 'created':
      return `Created ${cssPath} with the ${label} tokens`;
    case 'replaced-tokens':
      return `Replaced the earlier NachUI tokens in ${cssPath} with the ${label} tokens`;
    case 'replaced-styles':
      return `Replaced the styles in ${cssPath} with the ${label} tokens`;
    case 'appended':
      return `Added the ${label} tokens after your styles in ${cssPath}`;
  }
}

function summaryNote(rows: [string, string][]): string {
  const width = Math.max(...rows.map(([label]) => label.length)) + 2;
  return rows.map(([label, value]) => `${label.padEnd(width)}${value}`).join('\n');
}

export async function initCommand(options: InitOptions = {}) {
  const cwd = process.cwd();
  const saved: string[] = [];

  try {
    const existing = readConfig(cwd);

    const themes = await withSpinner(
      {
        start: 'Loading themes…',
        success: (list) => `Found ${plural(list.length, 'theme', 'themes')}.`,
        failure: "Couldn't load the themes.",
      },
      () => api.getThemes(),
    );

    const theme = await chooseTheme(themes, options.yes, options.theme);
    const label = themeLabel(theme);

    const assets = await withSpinner(
      {
        start: `Downloading the ${kleur.cyan(label)} theme…`,
        success: () => `Downloaded the ${label} theme.`,
        failure: `Couldn't download the ${label} theme.`,
      },
      () => api.getTheme(theme),
    );

    const cssPath = existing?.tailwind?.css || detectStylesheet(cwd);
    const baseDir = existing?.baseDir ?? (fs.existsSync(path.join(cwd, 'src')) ? 'src' : '.');
    const apiTailwind = (assets.config.tailwind ?? {}) as Record<string, unknown>;

    const config = {
      ...existing,
      ...assets.config,
      baseDir,
      tailwind: { ...existing?.tailwind, ...apiTailwind, css: cssPath },
    };
    fs.writeFileSync(path.join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
    saved.push(CONFIG_FILE);

    const tokens = await writeTokens(cwd, cssPath, assets.css, options.yes);
    saved.push(cssPath);

    const cnPath = installPath({ slug: 'lib/cn' }, baseDir);
    const cnAbsolute = resolveInside(cwd, cnPath);
    const cnState = fileState(cnAbsolute, assets.utils);
    let cnLine = `${cnPath} is already up to date`;

    if (cnState === 'create') {
      writeFileSafely(cnAbsolute, assets.utils);
      saved.push(cnPath);
      cnLine = `Created ${cnPath}`;
    } else if (cnState === 'conflict') {
      const replace =
        !options.yes &&
        (await confirmOrCancel(
          `${cnPath} is different from the NachUI version. Replace it?`,
          false,
        ));
      if (replace) {
        writeFileSafely(cnAbsolute, assets.utils);
        saved.push(cnPath);
      }
      cnLine = replace ? `Replaced ${cnPath}` : `Kept your ${cnPath}`;
    }

    await ensurePackages(CN_DEPENDENCIES, { yes: options.yes, cwd });

    const componentsDir = baseDir === '.' ? 'the project root' : `${baseDir}/`;
    p.note(
      summaryNote([
        ['Theme', label],
        ['Styles', stylesLine(tokens, cssPath, label)],
        ['Shared', cnLine],
        ['Components', `${componentsDir} (change baseDir in ${CONFIG_FILE} to move them)`],
      ]),
      'NachUI is set up',
    );
    p.outro(`Add your first component with ${kleur.cyan('npx nachui add button')}`);
  } catch (error) {
    reportError(error, saved);
  }
}
