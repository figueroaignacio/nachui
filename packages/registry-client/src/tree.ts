import type { RegistryItem } from './api';

export async function resolveTree(
  slugs: string[],
  fetchItem: (slug: string) => Promise<RegistryItem>,
): Promise<RegistryItem[]> {
  const items = new Map<string, RegistryItem>();
  const requested = new Set<string>();
  let frontier = [...new Set(slugs.map((s) => s.trim().toLowerCase()))];

  while (frontier.length > 0) {
    for (const slug of frontier) requested.add(slug);

    const fetched = await Promise.all(frontier.map((slug) => fetchItem(slug)));
    const next: string[] = [];

    for (const item of fetched) {
      if (items.has(item.slug)) continue;
      items.set(item.slug, item);
      requested.add(item.slug);

      for (const dependency of item.registryDependencies) {
        const slug = dependency.toLowerCase();
        if (!requested.has(slug) && !next.includes(slug)) next.push(slug);
      }
    }

    frontier = next;
  }

  return [...items.values()];
}

export function collectNpmDependencies(items: RegistryItem[]): string[] {
  return [...new Set(items.flatMap((item) => item.dependencies))].sort();
}
