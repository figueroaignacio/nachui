import fs from 'node:fs';
import path from 'node:path';
import families from '../packages/ui/families.json';
import { buildCatalogGraph } from './lib/catalog-graph';

const ROOT = path.resolve(__dirname, '..');
const UI_SRC = path.join(ROOT, 'packages/ui/src');
const TARGET = path.join(ROOT, 'apps/api/src/modules/registry/registry.json');

const srcDir = (codeDir: string) => codeDir.replace(/^src\//, '');

const seedDirs = new Map([
  ...families.families.map(({ id, codeDir }) => [srcDir(codeDir), id] as const),
  [srcDir(families.iconsDir), 'icons'] as const,
]);

const seeds = [...seedDirs.keys()].flatMap((dir) =>
  fs
    .readdirSync(path.join(UI_SRC, dir))
    .filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
    .map((name) => `${dir}/${name}`),
);

const read = (file: string) => fs.readFileSync(path.join(UI_SRC, file), 'utf8');

const { items, errors } = buildCatalogGraph({
  seeds,
  dirFamilies: new Map([
    ...seedDirs,
    ...families.supportFamilies.map((family) => [family, family] as const),
  ]),
  readFile: read,
  exists: (file) => fs.existsSync(path.join(UI_SRC, file)),
});

if (errors.length > 0) {
  console.error('build-registry FAILED: the CLI could not install these files:');
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

if (process.argv.includes('--check')) {
  console.log(`build-registry: ${items.length} items resolve.`);
} else {
  const registry = items.map(({ slug, name, family, file, ...dependencies }) => ({
    name,
    slug,
    type: family,
    code: read(file),
    ...dependencies,
  }));
  fs.writeFileSync(TARGET, JSON.stringify(registry));
  console.log(`build-registry: wrote ${items.length} items.`);
}
