import { FAMILY_DIRS, SUPPORT_FAMILIES } from '@repo/registry-client';

import type { RegistryEntry } from './sources';

export const FAMILIES = Object.keys(FAMILY_DIRS) as [string, ...string[]];

/** `ui/button` is `ui`; rows that predate qualified slugs carry it in `type`. */
export function familyOf(entry: { slug: string; type?: string | null }): string {
  const [family, name] = entry.slug.split('/');
  return name === undefined ? (entry.type ?? 'ui') : (family ?? 'ui');
}

export function qualifiedSlug(entry: { slug: string; type?: string | null }): string {
  return entry.slug.includes('/') ? entry.slug : `${familyOf(entry)}/${entry.slug}`;
}

export function isSupportFamily(family: string): boolean {
  return SUPPORT_FAMILIES.has(family);
}

/** A fence longer than any backtick run inside the code, so it never closes early. */
export function fenced(code: string, language: string): string {
  const longest = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(Math.max(3, longest + 1));
  return `${fence}${language}\n${code.replace(/\n+$/, '')}\n${fence}`;
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j] ?? 0;
      row[j] = Math.min(
        current + 1,
        (row[j - 1] ?? 0) + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = current;
    }
  }
  return row[b.length] ?? 0;
}

/** Close names for a slug that does not exist, best first. */
export function suggestComponents(input: string, entries: RegistryEntry[], limit = 5): string[] {
  const wanted = input.trim().toLowerCase().split('/').pop() ?? '';
  if (!wanted) return [];

  return entries
    .map((entry) => {
      const slug = qualifiedSlug(entry);
      const name = slug.split('/').pop() ?? slug;
      const score =
        name === wanted
          ? 0
          : name.includes(wanted) || wanted.includes(name)
            ? 1
            : distance(name, wanted) <= Math.max(1, Math.floor(wanted.length / 4))
              ? 2
              : Infinity;
      return { slug, score };
    })
    .filter(({ score }) => Number.isFinite(score))
    .sort((a, b) => a.score - b.score || a.slug.localeCompare(b.slug))
    .slice(0, limit)
    .map(({ slug }) => slug);
}
