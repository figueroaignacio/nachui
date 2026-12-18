import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const config = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../families.json'), 'utf8'),
);

export const FAMILIES = config.families;
export const DEMOS_DIR = config.demosDir;
export const EXAMPLES_DIR = config.examplesDir;
export const BRICKS_DIR = config.bricksDir;
export const ICONS_DIR = config.iconsDir;

export const COMPONENT_IMPORT_DIRS = [
  ...FAMILIES.map((family) => family.codeDir.replace(/^src\//, '')),
  ICONS_DIR.replace(/^src\//, ''),
];

export const LIB_IMPORT_DIR = config.libDir;
