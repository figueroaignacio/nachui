'use client';

import {
  scrollFadeStyle,
  scrollShadowClassName,
  useScrollEdges,
  type ScrollAxis,
} from '@repo/ui/lib/scroll-hint';
import { cn } from '@repo/ui/lib/cn';
import { assignRef } from '@repo/ui/lib/overlay';
import { useCallback } from 'react';

type ScrollFadeProps = React.HTMLAttributes<HTMLDivElement> & {
  axis?: ScrollAxis;
  size?: string;
  fadeStart?: boolean;
  ref?: React.Ref<HTMLDivElement>;
};

function useMergedTrack(
  track: (node: HTMLDivElement | null) => void,
  ref?: React.Ref<HTMLDivElement>,
) {
  return useCallback(
    (node: HTMLDivElement | null) => {
      track(node);
      assignRef(ref, node);
    },
    [track, ref],
  );
}

/**
 * A scroller whose edge fades only where more content is waiting, so a row
 * with a hidden scrollbar still reads as one that scrolls.
 */
export function ScrollFade({
  axis = 'x',
  size,
  fadeStart = true,
  style,
  ref,
  ...props
}: ScrollFadeProps) {
  const { track, edges, dir } = useScrollEdges<HTMLDivElement>(axis);
  const mergedRef = useMergedTrack(track, ref);
  const shown = fadeStart ? edges : { ...edges, start: false };
  return (
    <div
      ref={mergedRef}
      style={{ ...scrollFadeStyle(axis, shown, dir, size), ...style }}
      {...props}
    />
  );
}

type ScrollShadowProps = React.HTMLAttributes<HTMLDivElement> & {
  scrollerClassName?: string;
  scrollerRef?: React.Ref<HTMLDivElement>;
};

/**
 * A vertical scroller that keeps its text legible to the edge: a soft shadow
 * under the top and over the bottom appears only while there is more to see.
 */
export function ScrollShadow({
  className,
  scrollerClassName,
  scrollerRef,
  children,
  ...props
}: ScrollShadowProps) {
  const { track, edges } = useScrollEdges<HTMLDivElement>('y');
  const mergedRef = useMergedTrack(track, scrollerRef);
  return (
    <div className={cn('relative flex min-h-0 flex-col', className)}>
      <div ref={mergedRef} className={cn('min-h-0 flex-1', scrollerClassName)} {...props}>
        {children}
      </div>
      <div aria-hidden="true" className={scrollShadowClassName('top', edges.start)} />
      <div aria-hidden="true" className={scrollShadowClassName('bottom', edges.end)} />
    </div>
  );
}
