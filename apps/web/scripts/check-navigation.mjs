/* global console, process */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES = ['en', 'es'];
const DOCS_ROOT = join(APP_ROOT, 'src/content/docs');
const BRICKS_REGISTRY = join(APP_ROOT, 'src/features/bricks/lib/bricks-registry.ts');

function collectHrefs(locale) {
  const found = [];

  const push = (href, source) => {
    if (typeof href === 'string' && href.startsWith('/')) found.push({ href, source });
  };

  const docs = JSON.parse(readFileSync(join(APP_ROOT, `src/locales/${locale}/docs.json`), 'utf8'));
  for (const section of docs.navigation ?? []) {
    for (const item of section.items ?? []) {
      push(item.href, `docs.json > ${section.title} > ${item.title}`);
    }
  }

  const ui = JSON.parse(readFileSync(join(APP_ROOT, `src/locales/${locale}/ui.json`), 'utf8'));
  for (const item of ui.navigation ?? []) {
    push(item.href, `ui.json > navigation > ${item.title}`);
  }
  for (const item of ui.elementsMenu?.items ?? []) {
    push(item.href, `ui.json > elementsMenu > ${item.title}`);
  }

  return found;
}

const VALID_BADGES = new Set(['new', 'updated']);

function collectBadges(locale, problems) {
  const badges = new Map();

  const docs = JSON.parse(readFileSync(join(APP_ROOT, `src/locales/${locale}/docs.json`), 'utf8'));
  for (const section of docs.navigation ?? []) {
    for (const item of section.items ?? []) {
      if (item.badge === undefined) continue;
      if (!VALID_BADGES.has(item.badge)) {
        problems.push(
          `[${locale}] ${item.href} has badge "${item.badge}"; ` +
            `valid values: ${[...VALID_BADGES].join(', ')}  (docs.json > ${section.title} > ${item.title})`,
        );
        continue;
      }
      badges.set(item.href, item.badge);
    }
  }

  for (const badge of VALID_BADGES) {
    if (!docs.badges?.[badge]) {
      problems.push(`[${locale}] docs.json is missing the "badges.${badge}" label`);
    }
  }

  return badges;
}

function checkBadgeParity(byLocale, problems) {
  const hrefs = new Set(byLocale.flatMap(([, badges]) => [...badges.keys()]));

  for (const href of hrefs) {
    const values = byLocale.map(([locale, badges]) => `${locale}=${badges.get(href) ?? 'none'}`);
    const unique = new Set(byLocale.map(([, badges]) => badges.get(href)));
    if (unique.size > 1) {
      problems.push(`${href} has mismatched badges across locales: ${values.join(', ')}`);
    }
  }
}

const SECTION_ID = /^[a-z][a-z0-9-]*$/;

function checkSectionIds(problems) {
  const idsByLocale = LOCALES.map((locale) => {
    const docs = JSON.parse(
      readFileSync(join(APP_ROOT, `src/locales/${locale}/docs.json`), 'utf8'),
    );
    const ids = (docs.navigation ?? []).map((section) => section.id);
    const seen = new Set();
    ids.forEach((id, index) => {
      const title = docs.navigation[index]?.title;
      if (typeof id !== 'string' || !SECTION_ID.test(id)) {
        problems.push(
          `[${locale}] docs.json > ${title} needs an "id" in kebab-case (got ${JSON.stringify(id)})`,
        );
      } else if (seen.has(id)) {
        problems.push(`[${locale}] docs.json has the section id "${id}" more than once`);
      }
      seen.add(id);
    });
    return [locale, ids.join(', ')];
  });

  const [reference, ...rest] = idsByLocale;
  for (const [locale, ids] of rest) {
    if (ids !== reference[1]) {
      problems.push(
        `docs.json section ids differ across locales: ${reference[0]}=[${reference[1]}], ${locale}=[${ids}]`,
      );
    }
  }
}

function readFrontmatter(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
}

function findDocFile(locale, slug) {
  const base = join(DOCS_ROOT, locale);
  const candidates = slug
    ? [join(base, `${slug}.mdx`), join(base, slug, 'index.mdx')]
    : [join(base, 'index.mdx')];

  for (const candidate of candidates) {
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {
      continue;
    }
  }
  return null;
}

function readBrickSlugs() {
  const source = readFileSync(BRICKS_REGISTRY, 'utf8');
  const slugs = [...source.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1]);

  if (slugs.length === 0) {
    throw new Error(
      `check-navigation: found no brick slugs in ${BRICKS_REGISTRY}. ` +
        'The registry shape changed and this guard needs updating.',
    );
  }
  return new Set(slugs);
}

function collectDocsWithoutPublishedFlag() {
  const missing = [];

  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.mdx') && !/^published:/m.test(readFrontmatter(full))) {
        missing.push(full.slice(APP_ROOT.length + 1));
      }
    }
  };

  walk(DOCS_ROOT);
  return missing;
}

function collectUnquotedColons(problems) {
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.endsWith('.mdx')) continue;
      for (const line of readFrontmatter(full).split('\n')) {
        const match = /^([A-Za-z_]+):\s+(.*)$/.exec(line);
        if (!match) continue;
        const value = match[2].trim();
        if (/^['"[{|>]/.test(value)) continue;
        if (/:\s/.test(value)) {
          problems.push(
            `${full.slice(APP_ROOT.length + 1)}: "${match[1]}" has an unquoted ": ", which breaks the YAML and drops the page. Wrap the value in quotes.`,
          );
        }
      }
    }
  };
  walk(DOCS_ROOT);
}

function hasAppPage(href) {
  const root = join(APP_ROOT, 'src/app/[locale]');
  const groups = readdirSync(root).filter((name) => /^\(.+\)$/.test(name));
  return ['', ...groups].some((group) => {
    const page = join(root, group, href.slice(1), 'page.tsx');
    return statSync(page, { throwIfNoEntry: false })?.isFile() ?? false;
  });
}

function main() {
  const brickSlugs = readBrickSlugs();
  const problems = [];
  collectUnquotedColons(problems);
  const unchecked = [];
  let checked = 0;

  for (const locale of LOCALES) {
    for (const { href, source } of collectHrefs(locale)) {
      checked++;

      if (href === '/') continue;

      if (href === '/docs' || href.startsWith('/docs/')) {
        const slug = href.replace(/^\/docs\/?/, '');
        const file = findDocFile(locale, slug);

        if (!file) {
          problems.push(`[${locale}] ${href} has no mdx file  (${source})`);
        } else if (!/^published:\s*true\s*$/m.test(readFrontmatter(file))) {
          problems.push(
            `[${locale}] ${href} is not published  (${source})\n` +
              `          add "published: true" to ${file.slice(APP_ROOT.length + 1)}`,
          );
        }
        continue;
      }

      if (href.startsWith('/bricks/')) {
        const slug = href.replace('/bricks/', '');
        if (!brickSlugs.has(slug)) {
          const hint = brickSlugs.has(slug.toLowerCase())
            ? ` (did you mean "${slug.toLowerCase()}"?)`
            : '';
          problems.push(`[${locale}] ${href} is not a brick category${hint}  (${source})`);
        }
        continue;
      }

      if (hasAppPage(href)) continue;

      unchecked.push(`[${locale}] ${href}  (${source})`);
    }
  }

  checkSectionIds(problems);

  checkBadgeParity(
    LOCALES.map((locale) => [locale, collectBadges(locale, problems)]),
    problems,
  );

  const missingFlag = collectDocsWithoutPublishedFlag();

  if (problems.length === 0 && missingFlag.length === 0) {
    console.log(`check-navigation: ${checked} links ok across ${LOCALES.join(', ')}`);
    if (unchecked.length > 0) {
      console.log(
        `check-navigation: ${unchecked.length} link(s) not covered by any rule:\n  ` +
          unchecked.join('\n  '),
      );
    }
    return;
  }

  console.error('check-navigation FAILED\n');
  if (problems.length > 0) {
    console.error('Broken navigation links:');
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('');
  }
  if (missingFlag.length > 0) {
    console.error('Docs with no `published` in frontmatter (they default to false and 404):');
    for (const file of missingFlag) console.error(`  ${file}`);
    console.error('');
  }
  process.exit(1);
}

main();
