import { ThemesView } from '@/features/themes/views/themes-view';
import { pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function ThemesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ThemesView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.themes' });

  return pageMetadata({
    locale,
    path: '/themes',
    title: t('title'),
    description: t('subtitle'),
  });
}
