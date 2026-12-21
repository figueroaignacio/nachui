'use client';

import {
  scrollFadeStyle,
  scrollShadowClassName,
  useScrollEdges,
  type ScrollAxis,
} from '@nachui/ui/lib/scroll-hint';
import { cn } from '@nachui/ui/lib/cn';
import { assignRef } from '@nachui/ui/lib/overlay';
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
