import { SpritesView } from '@/features/sprites/views/sprites-view';
import { pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function SpritesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SpritesView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.sprites' });

  return pageMetadata({
    locale,
    path: '/sprites',
    title: t('title'),
    description: t('subtitle'),
  });
}
