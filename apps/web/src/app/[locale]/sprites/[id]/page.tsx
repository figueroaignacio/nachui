import { CAST, findMember } from '@/features/sprites/lib/cast';
import { SpriteView } from '@/features/sprites/views/sprite-view';
import { pageMetadata } from '@/lib/metadata';
import type { Locale } from '@/lib/constants';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type PageProps = {
  params: Promise<{ locale: Locale; id: string }>;
};

export function generateStaticParams() {
  return CAST.map((member) => ({ id: member.id }));
}

export default async function SpritePage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return <SpriteView id={id} />;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: 'sections.sprites' });
  const member = findMember(id);

  if (!member) return {};

  return pageMetadata({
    locale,
    path: `/sprites/${member.id}`,
    title: t(`cast.${member.id}.name`),
    description: t(`cast.${member.id}.note`),
  });
}
