import path from 'node:path';
import families from '@nachui/ui/families.json';

export const FAMILY_DIRS: Readonly<Record<string, string>> = Object.fromEntries([
  ...families.families.map((family) => [family.id, family.installDir]),
  ['icons', families.iconsDir.replace(/^src\//, '')],
  ...families.supportFamilies.map((family) => [family, family]),
]);

export const SUPPORT_FAMILIES: ReadonlySet<string> = new Set(families.supportFamilies);

const SEGMENT = /^[a-z0-9-]+$/;
const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)?$/;

export class InvalidSlugError extends Error {}

export function isValidSlug(slug: string): boolean {
  return SLUG.test(slug);
}

export function splitSlug(slug: string): { family: string | null; name: string } {
  const value = slug.trim().toLowerCase();
  if (!isValidSlug(value)) {
    throw new InvalidSlugError(
      `"${slug}" can't be a component name. Use lowercase letters, numbers and dashes, like "button" or "ui/button".`,
    );
  }

  const [first, second] = value.split('/') as [string, string | undefined];
  return second === undefined ? { family: null, name: first } : { family: first, name: second };
}

function fileExtension(family: string): string {
  return SUPPORT_FAMILIES.has(family) ? '.ts' : '.tsx';
}

function familyDir(family: string): string {
  return FAMILY_DIRS[family] ?? family;
}

export function installPath(item: { slug: string; type?: string | null }, baseDir: string): string {
  const { family: slugFamily, name } = splitSlug(item.slug);
  const family = slugFamily ?? item.type ?? 'ui';

  if (!SEGMENT.test(family)) {
    throw new InvalidSlugError(
      `The registry sent "${item.slug}" with a folder NachUI doesn't know, "${family}". Report it at https://github.com/figueroaignacio/nachui/issues.`,
    );
  }

  return path.posix.join(baseDir, familyDir(family), `${name}${fileExtension(family)}`);
}
