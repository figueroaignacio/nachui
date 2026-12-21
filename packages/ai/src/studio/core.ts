import { installPath as installPathOf } from '@nachui/registry-client';

export * from './check.js';
export * from './messages.js';
export * from './paths.js';
export * from './workspace.js';

export function installPath(slug: string, baseDir: string): string {
  return installPathOf({ slug }, baseDir);
}
