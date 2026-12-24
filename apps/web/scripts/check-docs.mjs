/* global console, process */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_ROOT = join(APP_ROOT, 'src/content/docs');
const BADGE_DAYS = 30;

const SECTIONS = {
  en: {
    lead: ['Installation', 'Anatomy', 'Composition'],
    tail: ['Keyboard', 'Accessibility', 'API reference'],
    replaced: {
      Variants: 'Examples',
      Sizes: 'Examples',
      Statuses: 'Examples',
      Features: 'Anatomy',
    },
    filler: /^Use the following composition/m,
  },
  es: {
    lead: ['Instalación', 'Anatomía', 'Composición'],
    tail: ['Teclado', 'Accesibilidad', 'Referencia de API'],
    replaced: {
      Variantes: 'Ejemplos',
      Tamaños: 'Ejemplos',
      Características: 'Anatomía',
    },
    filler: /^(Usá|Utilizá) la siguiente composición/m,
  },
};

const problems = [];
const outlines = new Map();

function checkOrder(page, locale, headings) {
  const { lead, tail, replaced } = SECTIONS[locale];
  const rank = (title) => {
    if (lead.includes(title)) return lead.indexOf(title);
    if (tail.includes(title)) return lead.length + 1 + tail.indexOf(title);
    return lead.length;
  };
  const seen = new Set();
  let last = -1;
  for (const title of headings) {
    if (seen.has(title)) problems.push(`${page}: the section "${title}" appears twice`);
    seen.add(title);
    if (replaced[title]) problems.push(`${page}: "${title}" goes under "${replaced[title]}"`);
    if (rank(title) < last) problems.push(`${page}: "${title}" is out of order`);
    last = Math.max(last, rank(title));
  }
  if (headings.at(-1) !== tail.at(-1))
    problems.push(`${page}: the last section must be "${tail.at(-1)}"`);
}

for (const locale of Object.keys(SECTIONS)) {
  const root = join(DOCS_ROOT, locale, 'elements');
  for (const family of readdirSync(root, { withFileTypes: true })) {
    if (!family.isDirectory()) continue;
    for (const file of readdirSync(join(root, family.name))) {
      if (!file.endsWith('.mdx') || file === 'index.mdx') continue;
      const page = `${locale}/elements/${family.name}/${file}`;
      const source = readFileSync(join(root, family.name, file), 'utf8');
      const prose = source.replace(/^```[\s\S]*?^```/gm, '');
      const headings = [...prose.matchAll(/^(#{2,3}) (.+)$/gm)];

      const outline = [
        ...headings.map((match) => match[1].length),
        ...[...prose.matchAll(/demo="([^"]+)"/g)].map((match) => match[1]),
      ].join(' ');
      const key = `${family.name}/${file}`;
      if (outlines.has(key) && outlines.get(key) !== outline)
        problems.push(`${key}: en and es have different sections or demos`);
      outlines.set(key, outline);

      checkOrder(
        page,
        locale,
        headings.filter((match) => match[1] === '##').map((match) => match[2]),
      );

      if (SECTIONS[locale].filler.test(prose))
        problems.push(`${page}: the tree needs no sentence before it`);

      const previews = [...prose.matchAll(/<ComponentPreview[^>]*demo="([^"]+)"/g)];
      if (previews.slice(1).some((match) => match[1] === previews[0][1]))
        problems.push(`${page}: "${previews[0][1]}" is already on the stage, show another demo`);

      for (const [, , title] of headings)
        if (locale === 'es' && / \([A-Z][A-Za-z &]*\)$/.test(title))
          problems.push(`${page}: "${title}" repeats the name in English`);
    }
  }
}

const today = Date.now();
const stale = [];
for (const locale of Object.keys(SECTIONS)) {
  const docs = JSON.parse(readFileSync(join(APP_ROOT, `src/locales/${locale}/docs.json`), 'utf8'));
  for (const item of docs.navigation.flatMap((section) => section.items)) {
    if (!item.badge) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.since ?? '')) {
      problems.push(
        `${locale}/docs.json: ${item.href} has a badge and needs "since": "YYYY-MM-DD"`,
      );
      continue;
    }
    if (locale === 'en' && today - Date.parse(item.since) > BADGE_DAYS * 86_400_000)
      stale.push(`${item.href} (since ${item.since})`);
  }
}

if (stale.length > 0)
  console.warn(
    `check-docs: remove the badge of ${stale.length} item(s) older than ${BADGE_DAYS} days:\n  ${stale.join('\n  ')}`,
  );

if (problems.length > 0) {
  console.error('check-docs FAILED\n');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log('check-docs passed');
