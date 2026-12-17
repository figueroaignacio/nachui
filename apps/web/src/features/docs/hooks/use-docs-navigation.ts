import { useDocsSections } from '@/hooks/use-docs-sections';
import { useMemo } from 'react';
import { getReadingOrder } from '../lib/docs-tree';

export function useDocsNavigation(currentPath: string) {
  const sections = useDocsSections();

  return useMemo(() => {
    const pages = getReadingOrder(sections);
    const index = pages.findIndex((page) => page.href === currentPath);
    if (index === -1) return { prev: null, next: null };

    return { prev: pages[index - 1] ?? null, next: pages[index + 1] ?? null };
  }, [sections, currentPath]);
}
