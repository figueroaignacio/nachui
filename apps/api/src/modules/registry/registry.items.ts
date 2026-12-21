import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export interface RegistryItem {
  name: string;
  slug: string;
  type: string;
  code: string;
  dependencies: string[];
  registryDependencies: string[];
}

export const REGISTRY_ITEMS = Symbol('REGISTRY_ITEMS');

export function loadRegistryItems(): RegistryItem[] {
  const file = ['registry.json', 'modules/registry/registry.json']
    .map((name) => path.resolve(__dirname, name))
    .find((candidate) => existsSync(candidate));
  if (!file) {
    throw new Error(
      'registry.json is missing. Run `pnpm --filter @nachui/api generate:registry` to build it.',
    );
  }
  return JSON.parse(readFileSync(file, 'utf8')) as RegistryItem[];
}
