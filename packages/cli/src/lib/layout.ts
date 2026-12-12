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
 * Every file a slug could be installed at, with its full name. A qualified
 * slug has one; a bare name could be in any family, which `remove` has to
 * check on disk.
 */
export function candidateFiles(slug: string, baseDir: string): { slug: string; path: string }[] {
  const { family, name } = splitSlug(slug);
  const families = family ? [family] : Object.keys(FAMILY_DIRS);
  return families.map((f) => {
    const qualified = `${f}/${name}`;
    return { slug: qualified, path: installPath({ slug: qualified }, baseDir) };
  });
}

export function candidatePaths(slug: string, baseDir: string): string[] {
  return candidateFiles(slug, baseDir).map((file) => file.path);
}

/** Resolves a project-relative path, refusing anything that escapes `cwd`. */
export function resolveInside(cwd: string, relative: string): string {
  const root = path.resolve(cwd);
  const absolute = path.resolve(root, relative);
  const fromRoot = path.relative(root, absolute);

  if (fromRoot === '' || fromRoot.startsWith('..') || path.isAbsolute(fromRoot)) {
    throw new InvalidSlugError(
      `NachUI only writes inside your project, and ${relative} is outside it. Check baseDir in nachui.json.`,
    );
  }

  return absolute;
}
