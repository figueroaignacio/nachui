import type { SearchResultItem } from '@/lib/definitions';

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function calculateRelevanceScore(item: SearchResultItem, query: string): number {
  const needle = normalizeSearchText(query);
  const title = normalizeSearchText(item.title);
  const href = item.href.toLowerCase();

  if (title === needle) return 1000;
  if (href === needle) return 900;

  if (title.startsWith(needle)) return 800;
  if (href.startsWith(needle)) return 700;

  if (title.includes(needle)) return 600;
  if (href.includes(needle)) return 500;

  return 0;
}
