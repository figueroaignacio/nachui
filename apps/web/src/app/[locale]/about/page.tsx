import { AboutView } from '@/features/about/views/about-view';
import { OG_IMAGE, pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AboutView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.about' });

  return pageMetadata({
    locale,
    path: '/about',
    title: t('title'),
    description: t('subtitle'),
    image: OG_IMAGE.about,
  });
}
