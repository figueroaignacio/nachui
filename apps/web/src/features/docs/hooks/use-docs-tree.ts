import { useDocsSections } from '@/hooks/use-docs-sections';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { buildDocsTree, type DocsTree } from '../lib/docs-tree';

const CATALOG = '/components';

/** The docs tree of the current locale, with the catalog among its links. */
export function useDocsTree(): DocsTree {
  const t = useTranslations('docs.sidebar');
  const sections = useDocsSections();

  return useMemo(() => {
    const { links, groups } = buildDocsTree(sections, t('overview'));
    const [first, ...others] = links;
    const catalog = { title: t('catalog'), href: CATALOG };
    return { links: first ? [first, catalog, ...others] : [catalog], groups };
  }, [sections, t]);
}
