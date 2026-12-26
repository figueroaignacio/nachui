'use client';

import { Separator } from '@nachui/ui/components/separator';
import { Skeleton } from '@nachui/ui/components/skeleton';
import { scrollFadeStyle, useScrollEdges } from '@nachui/ui/lib/scroll-hint';
import { useIsClient } from '@nachui/ui/lib/overlay';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { TocEntry, TocProps, Tree, useActiveItem } from './toc-tree';

function SkeletonItem({ width, subitems }: { width: number; subitems?: number[] }) {
  return (
    <li>
      <div className="flex items-center gap-2.5 px-2 py-2">
        <Skeleton
          variant="plain"
          className="bg-secondary rounded-full"
          style={{ height: 9, width }}
        />
      </div>
      {subitems && (
        <ul className="m-0 ml-3 list-none">
          {subitems.map((subWidth, i) => (
            <li key={i}>
              <div className="flex items-center gap-2.5 px-2 py-2">
                <Skeleton
                  variant="plain"
                  className="bg-secondary rounded-full"
                  style={{ height: 8, width: subWidth }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function TocSkeleton() {
  return (
    <div className="sticky top-[calc(var(--site-header-height)+2.5rem)] h-[calc(100vh-var(--site-header-height)-4.5rem)] transition-[top] duration-300 motion-reduce:transition-none">
      <Skeleton variant="plain" className="bg-secondary mx-2 mb-3 h-2 w-14 rounded-full" />
      <ul className="m-0 list-none">
        <SkeletonItem width={88} />
        <SkeletonItem width={72} subitems={[96, 80]} />
        <SkeletonItem width={64} />
        <SkeletonItem width={104} subitems={[72, 88, 64, 80, 112]} />
        <SkeletonItem width={80} subitems={[96]} />
      </ul>
    </div>
  );
}

type TocPanelProps = TocProps & {
  footer?: React.ReactNode;
};

export function Toc({ toc, footer }: TocPanelProps) {
  const itemIds = useMemo(() => {
    if (!toc) return [];
    const ids: string[] = [];
    const extractIds = (items: TocEntry[]) => {
      items.forEach((item) => {
        if (item.url) {
          const id = item.url.split('#')[1];
          if (id) ids.push(id);
        }
        if (item.items) extractIds(item.items);
      });
    };
    extractIds(toc);
    return ids;
  }, [toc]);
  const activeHeading = useActiveItem(itemIds);
  const mounted = useIsClient();
  const t = useTranslations('components.toc');
  const { track: trackToc, edges: tocEdges } = useScrollEdges<HTMLDivElement>('y');

  if (!toc || toc.length === 0) {
    return footer ? (
      <div className="sticky top-[calc(var(--site-header-height)+2.5rem)] transition-[top] duration-300 motion-reduce:transition-none">
        {footer}
      </div>
    ) : null;
  }

  if (!mounted) {
    return <TocSkeleton />;
  }

  return (
    <motion.div
      ref={trackToc}
      style={scrollFadeStyle('y', tocEdges)}
      className="hide-scrollbar sticky top-[calc(var(--site-header-height)+2.5rem)] h-[calc(100vh-var(--site-header-height)-4.5rem)] overflow-y-auto transition-[top] duration-300 motion-reduce:transition-none"
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <p className="text-muted-foreground mb-2 px-2.5 text-xs font-medium">{t('label')}</p>

      <Tree tree={toc} activeItem={activeHeading} />

      {footer && (
        <div className="mt-5">
          <Separator variant="plain" className="bg-border/40 mx-2 mb-4 w-auto" />
          {footer}
        </div>
      )}
    </motion.div>
  );
}
