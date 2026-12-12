import path from 'node:path';

import { FAMILY_DIRS, installPath, InvalidSlugError, splitSlug } from '@repo/registry-client';

export {
  FAMILY_DIRS,
  installPath,
  InvalidSlugError,
  isValidSlug,
  splitSlug,
  SUPPORT_FAMILIES,
} from '@repo/registry-client';

/**
 * Every path a slug could be installed at. A qualified slug has one; a bare
 * name could be in any family, which `remove` has to check on disk.
 */
export function candidatePaths(slug: string, baseDir: string): string[] {
  const { family, name } = splitSlug(slug);
  const families = family ? [family] : Object.keys(FAMILY_DIRS);
  return families.map((f) => installPath({ slug: `${f}/${name}` }, baseDir));
}

/** Resolves a project-relative path, refusing anything that escapes `cwd`. */
export function resolveInside(cwd: string, relative: string): string {
  const root = path.resolve(cwd);
  const absolute = path.resolve(root, relative);
  const fromRoot = path.relative(root, absolute);

  if (fromRoot === '' || fromRoot.startsWith('..') || path.isAbsolute(fromRoot)) {
    throw new InvalidSlugError(`Refusing to write outside the project: ${relative}`);
  }

  return absolute;
}
