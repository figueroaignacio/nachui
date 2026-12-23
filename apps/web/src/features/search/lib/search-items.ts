import type { SearchResultItem } from '@/lib/definitions';
import { calculateRelevanceScore } from './calculate-relevance-score';

export function searchItems(items: SearchResultItem[], query: string): SearchResultItem[] {
  const term = query.trim();
  if (!term) return [];

  return items
    .map((item) => ({ item, score: calculateRelevanceScore(item, term) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
