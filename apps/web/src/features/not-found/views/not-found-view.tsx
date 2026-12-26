'use client';

import { buttonVariants, Button } from '@nachui/ui/components/button';
import { ChevronLeftIcon } from '@nachui/ui/icons/chevron-left';
import { PlayFilledIcon } from '@nachui/ui/icons/play-filled';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import { PauseGlyph } from '@/components/common/pause-glyph';
import { CATALOG_FAMILIES } from '@/features/catalog/lib/catalog';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { getDocItems, getDocsSections } from '@/lib/docs-navigation';
import { focusRing } from '@/lib/styles';

import { NameWall } from '../components/name-wall';

interface NotFoundViewProps {
  home?: { href: string; label: string };
}

export function NotFoundView({ home }: NotFoundViewProps) {
  const t = useTranslations('pages.notFound');
  const tDocs = useTranslations('docs');
  const router = useRouter();
  const pathname = usePathname();
  const [playing, setPlaying] = React.useState(true);
  const names = getDocItems(
    getDocsSections(tDocs).filter((section) => CATALOG_FAMILIES.some((id) => id === section.id)),
  ).map((item) => item.title);

  return (
    <div className="pt-7 pb-20">
      <NameWall names={names} playing={playing} />
      <div className="mx-auto mt-9 w-full max-w-[36rem] px-5 md:mt-10 md:px-0">
        <h1 className="font-heading text-foreground text-[1.75rem] leading-[1.18] font-semibold tracking-[-0.035em] text-balance md:text-[2rem]">
          {t('title')}
        </h1>
        <p className="text-muted-strong mt-3.5 leading-relaxed">
          {t.rich('description', {
            path: () => (
              <code className="text-foreground font-mono text-sm wrap-anywhere">{pathname}</code>
            ),
          })}
        </p>
        <div className="mt-7 flex items-center gap-2.5">
          <Button
            variant="outline"
            leftIcon={<ChevronLeftIcon size={16} aria-hidden="true" />}
            onClick={() => router.back()}
          >
            {t('actionBack')}
          </Button>
          <Link href={home?.href ?? '/'} className={buttonVariants()}>
            {home?.label ?? t('actionHome')}
          </Link>
          <button
            type="button"
            aria-label={playing ? t('pause') : t('play')}
            onClick={() => setPlaying((value) => !value)}
            className={cn(
              'text-muted-foreground hover:text-foreground hover:bg-accent ms-auto inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors motion-reduce:hidden',
              focusRing,
            )}
          >
            {playing ? <PauseGlyph /> : <PlayFilledIcon size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
