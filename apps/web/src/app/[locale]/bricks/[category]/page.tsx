import { getAllCategorySlugs, getBrickCategory } from '@/features/bricks/lib/bricks-registry';
import { BrickCategoryView } from '@/features/bricks/views/brick-category-view';
import { getAssetUrl } from '@/lib/domains';
import { pageMetadata } from '@/lib/metadata';
import { LOCALES, type Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

type PageProps = {
  params: Promise<{ locale: Locale; category: string }>;
};

export default async function BricksCategoryPage({ params }: PageProps) {
  const { locale, category } = await params;
  setRequestLocale(locale);

  const brickCategory = getBrickCategory(category);

  if (!brickCategory) {
    notFound();
  }

  return <BrickCategoryView category={brickCategory} />;
}

export function generateStaticParams() {
  const slugs = getAllCategorySlugs();
  return LOCALES.flatMap((locale) =>
    slugs.map((category) => ({
      locale,
      category,
    })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, category } = await params;
  const brickCategory = getBrickCategory(category);

  if (!brickCategory) {
    return { title: 'Bricks' };
  }

  const t = await getTranslations({ locale, namespace: 'sections.bricks.pages' });
  const title = t(`${brickCategory.slug}.title`);
  const description = t(`${brickCategory.slug}.description`);
  const ogUrl = new URL(getAssetUrl('/api/og/bricks'));
  ogUrl.searchParams.set('title', title);
  ogUrl.searchParams.set('description', description);
  ogUrl.searchParams.set('count', String(brickCategory.bricks.length));

  return pageMetadata({
    locale,
    path: `/bricks/${category}`,
    title,
    description,
    image: ogUrl.toString(),
  });
}
