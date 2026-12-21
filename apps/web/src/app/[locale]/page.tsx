import { HomeView } from '@/features/landing/views/home-view';
import { pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'siteConfig' });

  return pageMetadata({
    locale,
    path: '/',
    title: { absolute: `NachUI · ${t('title')}` },
    socialTitle: t('title'),
    description: t('description'),
    imageAlt: t('description'),
    indexed: true,
  });
}
