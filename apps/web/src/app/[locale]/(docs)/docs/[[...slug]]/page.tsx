import { getStagePreview } from '@/lib/sidebar-previews';
import { ComponentDocView } from '@/features/docs/views/component-doc-view';
import { DocView } from '@/features/docs/views/doc-view';
import type { Locale } from '@/lib/constants';
import { ContentRepository } from '@/lib/content-repository';
import { getAssetUrl } from '@/lib/domains';
import { pageMetadata } from '@/lib/metadata';
import { allDocs as docs } from 'content-collections';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

type DocPageProps = {
  slug?: string[];
  locale: Locale;
};

async function getDocFromParams({ params }: { params: Promise<DocPageProps> }) {
  const parameters = await params;
  const slug = parameters.slug?.join('/') || '';

  const doc = ContentRepository.getDocBySlug(slug, parameters.locale);
  return doc?.published ? doc : undefined;
}

export default async function DocPage({ params }: { params: Promise<DocPageProps> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const doc = await getDocFromParams({ params });

  if (!doc) {
    notFound();
  }

  const preview = getStagePreview(doc);

  return preview ? <ComponentDocView doc={doc} preview={preview} /> : <DocView doc={doc} />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<DocPageProps>;
}): Promise<Metadata> {
  const parameters = await params;
  const { locale } = parameters;
  setRequestLocale(locale);
  const doc = await getDocFromParams({ params });
  const slugPath = parameters.slug?.join('/') || '';

  if (!doc) {
    const t = await getTranslations({ locale, namespace: 'docs.notFound' });
    return { title: t('metaTitle') };
  }

  const description = doc.description ?? '';
  const section = parameters.slug?.[0] ?? 'Docs';

  const ogUrl = new URL(getAssetUrl('/api/og/docs'));
  ogUrl.searchParams.set('title', doc.title);
  ogUrl.searchParams.set('description', description);
  ogUrl.searchParams.set('section', section);

  return pageMetadata({
    locale,
    path: `/docs/${slugPath}`,
    title: doc.title,
    socialTitle: doc.title,
    description,
    image: ogUrl.toString(),
    type: 'article',
    indexed: true,
  });
}

export async function generateStaticParams(): Promise<{ slug: string[]; locale: string }[]> {
  if (!Array.isArray(docs)) {
    console.error('docs is not an array!', typeof docs);
    return [];
  }

  return docs
    .filter((doc) => doc.published)
    .map((doc) => ({
      slug: doc.slugAsParams.split('/').filter(Boolean),
      locale: doc.locale || 'en',
    }));
}

export const dynamicParams = false;
