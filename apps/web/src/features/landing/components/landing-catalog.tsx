import { useTranslations } from 'next-intl';

import { CATALOG_FAMILIES } from '@/features/catalog/lib/catalog';
import { getDocsSections } from '@/lib/docs-navigation';

import { NameRows } from './name-rows';

export function LandingCatalog() {
  const sections = getDocsSections(useTranslations('docs'));
  const families = CATALOG_FAMILIES.flatMap(
    (id) => sections.find((section) => section.id === id) ?? [],
  );

  return (
    <NameRows
      names={families.flatMap((family) => family.items.map(({ href, title }) => ({ href, title })))}
      families={families.map((family) => ({ title: family.title, count: family.items.length }))}
    />
  );
}
