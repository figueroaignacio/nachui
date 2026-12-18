/* global console, process */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src');
const IMPORT = /(?:from|import)\s*\(?\s*['"]([^'"\n]+)['"]/g;
const BANNED = [
  { pattern: /^@\/shared\//, use: '@/components, @/hooks or @/lib' },
  {
    pattern: /^@nachui\/ui\/src\/(components|layout|hybrids|ai|icons|lib)\//,
    use: 'the public @nachui/ui export',
  },
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

function areaOf(path) {
  const parts = relative(SRC, path).split(sep);
  if (parts[0] === 'features') {
    return existsSync(join(SRC, 'features', parts[1])) ? `features/${parts[1]}` : null;
  }
  return parts[0] === 'shared' ? 'shared' : null;
}

function targetOf(file, specifier) {
  if (specifier.startsWith('@/features/')) return join(SRC, specifier.slice(2));
  if (/^@\/(components|hooks|lib|types)\//.test(specifier)) return join(SRC, 'shared');
  if (specifier.startsWith('.')) return resolve(dirname(file), specifier);
  return null;
}

const problems = [];
const edges = new Map();

for (const file of walk(SRC)) {
  if (file.includes(`${sep}generated${sep}`)) continue;
  const from = areaOf(file);
  const source = readFileSync(file, 'utf8');
  for (const [, specifier] of source.matchAll(IMPORT)) {
    const banned = BANNED.find((rule) => rule.pattern.test(specifier));
    if (banned) problems.push(`${relative(SRC, file)}: import ${specifier} through ${banned.use}`);

    const target = targetOf(file, specifier);
    const to = target && areaOf(target);
    if (!from || !to || from === to) continue;
    if (from === 'shared') {
      problems.push(`${relative(SRC, file)}: shared code imports ${specifier}`);
      continue;
    }
    if (to === 'shared') continue;
    if (!edges.has(from)) edges.set(from, new Set());
    edges.get(from).add(to);
  }
}

const state = new Map();
const stack = [];
function visit(node) {
  state.set(node, 'open');
  stack.push(node);
  for (const next of edges.get(node) ?? []) {
    if (state.get(next) === 'open') {
      problems.push(`feature cycle: ${[...stack.slice(stack.indexOf(next)), next].join(' -> ')}`);
    } else if (!state.has(next)) {
      visit(next);
    }
  }
  stack.pop();
  state.set(node, 'done');
}
for (const node of edges.keys()) if (!state.has(node)) visit(node);

if (problems.length > 0) {
  console.error(`check-imports: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

const count = [...edges.values()].reduce((total, set) => total + set.size, 0);
console.log(`check-imports: ${edges.size} features, ${count} one-way dependencies, no cycles`);
