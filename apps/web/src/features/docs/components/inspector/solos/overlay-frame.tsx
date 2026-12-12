'use client';

import { cn } from '@repo/ui/lib/cn';
import { PortalContainer } from '@repo/ui/lib/overlay';
import * as React from 'react';

interface SoloFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * A small screen for overlays. It contains fixed positioning and is the portal
 * container, so a dialog, a drawer or a menu opens inside it, measured and
 * zoomed with the rest of the stage, instead of over the docs page.
 */
export function SoloFrame({ children, className }: SoloFrameProps) {
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setFrame}
      className={cn(
        'bg-background relative flex h-[26rem] w-[40rem] items-center justify-center overflow-hidden rounded-lg shadow-sm [contain:layout_paint]',
        className,
      )}
    >
      {frame && <PortalContainer container={frame}>{children}</PortalContainer>}
    </div>
  );
}
