'use client';

import { FittedDemo, useDemo } from '@/components/common/live-demo';
import { NavBadge } from '@/components/common/nav-badge';
import { Link } from '@/i18n/navigation';
import { cn } from '@nachui/ui/lib/cn';
import * as React from 'react';
import type { CatalogEntry } from '../lib/catalog';
import {
  TileArrow,
  tileClassName,
  tileFooterClassName,
  tileGroundClassName,
  tileStageClassName,
  type TileGround,
} from './tile-parts';

const NEAR_VIEWPORT = '240px';

function useNearViewport<T extends Element>() {
  const ref = React.useRef<T>(null);
  const [near, setNear] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { rootMargin: NEAR_VIEWPORT },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  return [ref, near] as const;
}

interface CatalogTileProps {
  entry: CatalogEntry;
  ground?: TileGround;
  className?: string;
}

export function CatalogTile({ entry, ground = 'page', className }: CatalogTileProps) {
  const [stageRef, near] = useNearViewport<HTMLDivElement>();
  const demo = useDemo(entry.component, entry.demo, near);

  return (
    <div
      className={cn(
        tileClassName,
        tileGroundClassName[ground],
        'has-focus-visible:ring-ring relative h-72 has-focus-visible:ring-2',
        className,
      )}
    >
      <div ref={stageRef} inert aria-hidden="true" data-no-select className={tileStageClassName}>
        {demo.status === 'ready' && (
          <FittedDemo Demo={demo.Demo} stageWidth={440} maxScale={1} padding={20} />
        )}
        {demo.status === 'loading' && (
          <div className="bg-muted/60 absolute inset-8 animate-pulse rounded-md motion-reduce:animate-none" />
        )}
      </div>
      <div className={tileFooterClassName}>
        <Link
          href={entry.href}
          className="truncate outline-none after:absolute after:inset-0 after:rounded-lg"
        >
          {entry.title}
        </Link>
        <NavBadge badge={entry.badge} />
        <TileArrow className="ms-auto" />
      </div>
    </div>
  );
}
