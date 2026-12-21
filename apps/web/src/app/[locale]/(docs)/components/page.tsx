import { CatalogView } from '@/features/catalog/views/catalog-view';
import { pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function ComponentsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CatalogView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.catalog' });

  return pageMetadata({
    locale,
    path: '/components',
    title: t('title'),
    description: t('metaDescription'),
  });
}
