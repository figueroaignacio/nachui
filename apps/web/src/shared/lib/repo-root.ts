import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE_MARKER = 'pnpm-workspace.yaml';

export function findRepoRoot(start: string, exists: (file: string) => boolean = fs.existsSync) {
  let dir = path.resolve(start);
  for (;;) {
    if (exists(path.join(dir, WORKSPACE_MARKER))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return path.resolve(start, '..', '..');
    dir = parent;
  }
}

let repoRoot: string | undefined;

export function fromRepoRoot(relativePath: string): string {
  repoRoot ??= findRepoRoot(process.cwd());
  return path.join(repoRoot, relativePath);
}
