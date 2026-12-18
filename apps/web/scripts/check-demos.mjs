/* global console, process */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COMPONENT_IMPORT_DIRS,
  DEMOS_DIR,
  EXAMPLES_DIR,
  LIB_IMPORT_DIR,
} from '../../../packages/ui/scripts/families.mjs';

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UI_ROOT = resolve(APP_ROOT, '../../packages/ui');
const UI_SRC = join(UI_ROOT, 'src');
const DEMOS_ROOT = join(UI_ROOT, DEMOS_DIR);
const EXAMPLES_ROOT = join(UI_ROOT, EXAMPLES_DIR);

const REWRITTEN_FAMILIES = [...COMPONENT_IMPORT_DIRS, LIB_IMPORT_DIR];
const COMPONENT_IMPORT = new RegExp(
  `import\\s+\\{([^}]+)\\}\\s+from\\s+['"]\\.\\./\\.\\./(${COMPONENT_IMPORT_DIRS.join('|')})/([^'"]+)['"]`,
  'g',
);

const hasClientDirective = (source) => /^\s*(['"])use client\1/.test(source);

function findServerBoundaryReads(source) {
  if (hasClientDirective(source)) return [];

  const importedFrom = new Map();
  for (const [, names, dir, file] of source.matchAll(COMPONENT_IMPORT)) {
    for (const name of names.split(',')) {
      const local = name
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (local) importedFrom.set(local, join(UI_SRC, dir, `${file}.tsx`));
    }
  }

  const found = new Set();
  for (const [, local] of source.matchAll(/\b([A-Z][A-Za-z0-9]*)\.[A-Z][A-Za-z0-9]*/g)) {
    const path = importedFrom.get(local);
    if (path && existsSync(path) && hasClientDirective(readFileSync(path, 'utf8'))) {
      found.add(local);
    }
  }

  return [...found];
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith('.tsx')) files.push(full);
  }
  return files;
}

function main() {
  const files = [...walk(DEMOS_ROOT), ...(existsSync(EXAMPLES_ROOT) ? walk(EXAMPLES_ROOT) : [])];
  const problems = [];

  if (files.length === 0) {
    console.error(`check-demos: found no demos in ${DEMOS_ROOT}. Path is wrong.`);
    process.exit(1);
  }

  for (const file of files) {
    const rel = file.slice(UI_SRC.length + 1);
    const source = readFileSync(file, 'utf8');

    if (/^export default/m.test(source)) {
      problems.push(`${rel}: uses "export default", the registry expects a named export`);
    }

    for (const component of findServerBoundaryReads(source)) {
      problems.push(
        `${rel}: reads ${component}.* but has no "use client". ${component} is a client ` +
          'component, so its subcomponents are undefined here. Add the directive.',
      );
    }

    for (const [, spec] of source.matchAll(/from ['"]([^'"]+)['"]/g)) {
      if (spec.startsWith('@nachui/ui')) {
        problems.push(
          `${rel}: imports "${spec}". Workspace imports are not rewritten, ` +
            'use a relative path so the copied snippet resolves.',
        );
        continue;
      }

      if (!spec.startsWith('.')) continue;

      const family = spec.match(/^\.\.\/\.\.\/([^/]+)\//)?.[1];
      if (!family || !REWRITTEN_FAMILIES.includes(family)) {
        problems.push(
          `${rel}: imports "${spec}", which rewriteDemoImports does not match. ` +
            `Known families: ${REWRITTEN_FAMILIES.join(', ')}.`,
        );
      }
    }
  }

  if (problems.length === 0) {
    console.log(`check-demos: ${files.length} demos and examples ok`);
    return;
  }

  console.error('check-demos FAILED\n');
  console.error('Demos that would ship broken:');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error('');
  process.exit(1);
}

main();
