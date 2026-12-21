import { BricksView } from '@/features/bricks/views/bricks-view';
import { OG_IMAGE, pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

export default async function BricksPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <BricksView />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.bricks' });

  return pageMetadata({
    locale,
    path: '/bricks',
    title: 'Bricks',
    description: t('description'),
    image: OG_IMAGE.bricks,
  });
}
