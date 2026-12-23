import { useCallback, useMemo, useState } from 'react';

import { useDocsSections } from '@/hooks/use-docs-sections';

import { flattenNavigationItems } from '../lib/flatten-navigation-items';
import { searchItems } from '../lib/search-items';

export function useSearch() {
  const [query, setQueryValue] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigation = useDocsSections();

  const items = useMemo(() => flattenNavigationItems(navigation), [navigation]);
  const results = useMemo(() => searchItems(items, query), [items, query]);
  const count = results.length;

  const setQuery = useCallback((next: string) => {
    setQueryValue(next);
    setSelectedIndex(0);
  }, []);

  const moveSelection = useCallback(
    (step: 1 | -1) => {
      if (count > 0) setSelectedIndex((current) => (current + step + count) % count);
    },
    [count],
  );

  return { query, setQuery, results, selectedIndex, setSelectedIndex, moveSelection };
}
