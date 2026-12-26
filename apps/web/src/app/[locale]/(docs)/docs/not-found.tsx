'use client';

import { useTranslations } from 'next-intl';

import { NotFoundView } from '@/features/not-found/views/not-found-view';

export default function DocsNotFound() {
  const t = useTranslations('docs.notFound');

  return <NotFoundView home={{ href: '/docs', label: t('goDocs') }} />;
}
