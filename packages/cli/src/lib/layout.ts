import path from 'node:path';

import { FAMILY_DIRS, installPath, InvalidSlugError, splitSlug } from '@nachui/registry-client';

export {
  FAMILY_DIRS,
  installPath,
  InvalidSlugError,
  isValidSlug,
  splitSlug,
  SUPPORT_FAMILIES,
} from '@nachui/registry-client';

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
