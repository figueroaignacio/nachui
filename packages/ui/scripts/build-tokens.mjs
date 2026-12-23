import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { applyPrimitives, fillHex, flatten } from '../tokens/lib/format.ts';
import { block, tailwindMapping, themeStylesheet } from '../tokens/lib/stylesheet.ts';

const UI_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = join(UI_ROOT, '../..');
const THEMES_DIR = join(UI_ROOT, 'tokens/themes');
const GLOBALS = join(UI_ROOT, 'src/css/globals.css');
const API_THEMES = join(REPO_ROOT, 'apps/api/src/modules/themes/css');
const INSTALL_GUIDES = ['en', 'es'].map((locale) =>
  join(REPO_ROOT, `apps/web/src/content/docs/${locale}/installation.mdx`),
);
const SITE_THEME = 'nachui';

const check = process.argv.includes('--check');

function replaceBetween(source, start, end, content, file) {
  const from = source.indexOf(start);
  const to = source.indexOf(end);
  if (from === -1 || to === -1 || to < from) {
    throw new Error(`${file} is missing the "${start}" and "${end}" markers.`);
  }
  return `${source.slice(0, from + start.length)}\n${content}\n${source.slice(to)}`;
}

const stale = [];

function emit(file, next) {
  const current = (() => {
    try {
      return readFileSync(file, 'utf8');
    } catch {
      return null;
    }
  })();
  if (current === next) return;
  if (check) stale.push(relative(REPO_ROOT, file));
  else writeFileSync(file, next);
}

const tokenNames = (tree) =>
  flatten(tree).flatMap(({ tokens }) => tokens.map((entry) => entry.name));

const themes = new Map();

for (const name of readdirSync(THEMES_DIR).sort()) {
  const theme = {};
  const primitivesFile = join(THEMES_DIR, name, 'primitives.tokens.json');
  const primitives = existsSync(primitivesFile)
    ? JSON.parse(readFileSync(primitivesFile, 'utf8'))
    : null;
  if (primitives && fillHex(primitives)) {
    emit(primitivesFile, `${JSON.stringify(primitives, null, 2)}\n`);
  }
  for (const mode of ['light', 'dark']) {
    const file = join(THEMES_DIR, name, `${mode}.tokens.json`);
    const tree = JSON.parse(readFileSync(file, 'utf8'));
    const resolved = primitives ? applyPrimitives(tree, primitives) : false;
    if (fillHex(tree) || resolved) emit(file, `${JSON.stringify(tree, null, 2)}\n`);
    theme[mode] = tree;
  }
  const lightNames = tokenNames(theme.light);
  const darkNames = tokenNames(theme.dark);
  const missing = lightNames.filter((token) => token !== 'radius' && !darkNames.includes(token));
  if (missing.length > 0) {
    throw new Error(`Theme "${name}" has no dark value for: ${missing.join(', ')}`);
  }
  themes.set(name, theme);
}

const site = themes.get(SITE_THEME);
if (!site)
  throw new Error(`Missing the "${SITE_THEME}" theme in ${relative(REPO_ROOT, THEMES_DIR)}`);

const light = flatten(site.light);
const dark = flatten(site.dark);

let globals = readFileSync(GLOBALS, 'utf8');
globals = replaceBetween(
  globals,
  '/* tokens:start */',
  '/* tokens:end */',
  `${block(':root', light)}\n\n${block('.dark', dark)}`,
  'globals.css',
);
globals = replaceBetween(
  globals,
  '/* tokens:theme:start */',
  '  /* tokens:theme:end */',
  tailwindMapping(light),
  'globals.css',
);
emit(GLOBALS, globals);

for (const [name, theme] of themes) {
  emit(join(API_THEMES, `${name}.css`), themeStylesheet(theme));
}

for (const guide of INSTALL_GUIDES) {
  const source = readFileSync(guide, 'utf8');
  emit(
    guide,
    replaceBetween(
      source,
      '{/* tokens:install:start */}',
      '{/* tokens:install:end */}',
      `\n\`\`\`css\n${themeStylesheet(site)}\`\`\`\n`,
      relative(REPO_ROOT, guide),
    ),
  );
}

if (stale.length > 0) {
  console.error('Token outputs are out of date. Run `pnpm --filter @nachui/ui tokens` and commit:');
  for (const file of stale) console.error(`  ${file}`);
  process.exit(1);
}

console.log(
  check
    ? `build-tokens: ${themes.size} themes up to date.`
    : `build-tokens: built ${themes.size} themes.`,
);
