'use client';

import * as React from 'react';
import { cn } from '../lib/cn';
import { assignRef } from '../lib/overlay';
import { scrollFadeStyle, useScrollEdges } from '../lib/scroll-hint';
import { useComposedRef } from '../lib/slot';

type ScrollAreaType = 'auto' | 'always' | 'hover' | 'scroll';
type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
type ScrollAreaVariant = 'roll' | 'plain';
type ScrollBarOrientation = 'vertical' | 'horizontal';

interface ScrollAreaContextValue {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  type: ScrollAreaType;
  scrollHideDelay: number;
  hovering: boolean;
  scrolling: boolean;
}

const ScrollAreaContext = React.createContext<ScrollAreaContextValue | null>(null);

function useScrollAreaContext(): ScrollAreaContextValue {
  const context = React.use(ScrollAreaContext);
  if (!context) throw new Error('ScrollArea parts must be used within ScrollArea');
  return context;
}

interface ScrollAreaProps extends React.ComponentProps<'div'> {
  type?: ScrollAreaType;
  orientation?: ScrollAreaOrientation;
  scrollHideDelay?: number;
  viewportRef?: React.Ref<HTMLDivElement>;
  viewportClassName?: string;
  label?: string;
  fade?: boolean;
  variant?: ScrollAreaVariant;
}

const ROLL_MAX = 20;
const ROLL_RATIO = 0.07;
const ROLL_FULL_AT = 30;

function setRoll(roll: HTMLElement | null, hidden: number) {
  if (!roll) return;
  const left = Math.max(0, hidden);
  roll.style.setProperty('--roll', `${Math.min(ROLL_MAX, left * ROLL_RATIO).toFixed(1)}px`);
  roll.style.opacity = Math.min(1, left / ROLL_FULL_AT).toFixed(2);
}

const ROLL_PAPER =
  'pointer-events-none absolute z-10 rounded-full opacity-0 [--roll-dark:color-mix(in_oklab,var(--foreground)_20%,var(--card))] [--roll-dim:color-mix(in_oklab,var(--foreground)_10%,var(--card))] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_18%,var(--card)),0_2px_6px_rgb(40_34_20/0.16)] dark:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_22%,var(--card)),0_2px_6px_rgb(0_0_0/0.5)]';

const ROLL_AXIS = {
  y: 'inset-x-[-7px] h-(--roll) bg-[linear-gradient(var(--roll-dim),var(--card)_40%,var(--roll-dark))]',
  x: 'inset-y-[-7px] w-(--roll) bg-[linear-gradient(90deg,var(--roll-dim),var(--card)_40%,var(--roll-dark))]',
};

const ROLL_SIDE = {
  y: { start: '-top-1.5', end: '-bottom-1.5' },
  x: { start: '-start-1.5', end: '-end-1.5' },
};

interface ScrollAreaRollsProps {
  axis: 'x' | 'y';
  viewportRef: React.RefObject<HTMLDivElement | null>;
}

const ScrollAreaRolls = ({ axis, viewportRef }: ScrollAreaRollsProps) => {
  const startRef = React.useRef<HTMLSpanElement>(null);
  const endRef = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vertical = axis === 'y';
      const range = vertical
        ? viewport.scrollHeight - viewport.clientHeight
        : viewport.scrollWidth - viewport.clientWidth;
      const position = Math.abs(vertical ? viewport.scrollTop : viewport.scrollLeft);
      setRoll(startRef.current, range > 1 ? position : 0);
      setRoll(endRef.current, range > 1 ? range - position : 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    viewport.addEventListener('scroll', schedule, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(viewport);
    for (const child of Array.from(viewport.children)) resize?.observe(child);
    const mutation =
      typeof MutationObserver === 'undefined' ? null : new MutationObserver(schedule);
    mutation?.observe(viewport, { childList: true, subtree: true, characterData: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', schedule);
      resize?.disconnect();
      mutation?.disconnect();
    };
  }, [axis, viewportRef]);

  return (
    <>
      <span
        ref={startRef}
        aria-hidden="true"
        data-slot="scroll-area-roll"
        data-edge="start"
        className={cn(ROLL_PAPER, ROLL_AXIS[axis], ROLL_SIDE[axis].start)}
      />
      <span
        ref={endRef}
        aria-hidden="true"
        data-slot="scroll-area-roll"
        data-edge="end"
        className={cn(ROLL_PAPER, ROLL_AXIS[axis], ROLL_SIDE[axis].end)}
      />
    </>
  );
};

const MIN_THUMB_SIZE = 18;

const ScrollAreaRoot = ({
  type = 'hover',
  orientation = 'vertical',
  scrollHideDelay = 600,
  viewportRef: externalViewportRef,
  viewportClassName,
  label,
  fade = true,
  variant = 'roll',
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ref,
  ...props
}: ScrollAreaProps) => {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = React.useState(false);
  const [scrolling, setScrolling] = React.useState(false);
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const fadeAxis = orientation === 'horizontal' ? 'x' : 'y';
  const scrollEdges = useScrollEdges<HTMLDivElement>(fadeAxis);
  const trackEdges = scrollEdges.track;
  const mergedViewportRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      trackEdges(node);
      assignRef(externalViewportRef, node);
    },
    [externalViewportRef, trackEdges],
  );

  const handleScroll = React.useCallback(() => {
    setScrolling(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setScrolling(false), scrollHideDelay);
  }, [scrollHideDelay]);

  React.useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const context = React.useMemo(
    () => ({ viewportRef, type, scrollHideDelay, hovering, scrolling }),
    [type, scrollHideDelay, hovering, scrolling],
  );

  const showVertical = orientation === 'vertical' || orientation === 'both';
  const showHorizontal = orientation === 'horizontal' || orientation === 'both';

  return (
    <ScrollAreaContext value={context}>
      <div
        ref={ref}
        data-slot="scroll-area"
        data-variant={variant}
        data-orientation={orientation}
        className={cn('relative', variant === 'plain' && 'overflow-hidden', className)}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          setHovering(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHovering(false);
        }}
        {...props}
      >
        <div
          ref={mergedViewportRef}
          data-slot="scroll-area-viewport"
          tabIndex={0}
          role={label ? 'region' : undefined}
          aria-label={label}
          onScroll={handleScroll}
          style={
            fade && variant === 'plain' && orientation !== 'both'
              ? scrollFadeStyle(fadeAxis, scrollEdges.edges, scrollEdges.dir)
              : undefined
          }
          className={cn(
            'focus-visible:ring-ring size-full [scrollbar-width:none] rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset [&::-webkit-scrollbar]:hidden',
            showVertical ? 'overflow-y-auto' : 'overflow-y-hidden',
            showHorizontal ? 'overflow-x-auto' : 'overflow-x-hidden',
            viewportClassName,
          )}
        >
          {children}
        </div>
        {variant === 'roll' && <ScrollAreaRolls axis={fadeAxis} viewportRef={viewportRef} />}
        {showVertical && <ScrollAreaBar orientation="vertical" />}
        {showHorizontal && <ScrollAreaBar orientation="horizontal" />}
      </div>
    </ScrollAreaContext>
  );
};
ScrollAreaRoot.displayName = 'ScrollArea';

interface ScrollAreaBarProps extends React.ComponentProps<'div'> {
  orientation?: ScrollBarOrientation;
  forceMount?: boolean;
}

interface ThumbMetrics {
  overflow: boolean;
  size: number;
  offset: number;
}

const ScrollAreaBar = ({
  orientation = 'vertical',
  forceMount = false,
  className,
  ref,
  ...props
}: ScrollAreaBarProps) => {
  const { viewportRef, type, hovering, scrolling } = useScrollAreaContext();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const setTrack = useComposedRef<HTMLDivElement>(trackRef, ref);
  const dragRef = React.useRef<{ start: number; scroll: number } | null>(null);
  const [metrics, setMetrics] = React.useState<ThumbMetrics>({
    overflow: false,
    size: 0,
    offset: 0,
  });
  const [dragging, setDragging] = React.useState(false);
  const isVertical = orientation === 'vertical';

  const measure = React.useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const scrollSize = isVertical ? viewport.scrollHeight : viewport.scrollWidth;
    const clientSize = isVertical ? viewport.clientHeight : viewport.clientWidth;
    const scrollPosition = isVertical ? viewport.scrollTop : viewport.scrollLeft;
    const trackSize = isVertical ? track.clientHeight : track.clientWidth;
    const overflow = scrollSize > clientSize + 1;

    if (!overflow || trackSize === 0) {
      setMetrics((previous) =>
        previous.overflow ? { overflow: false, size: 0, offset: 0 } : previous,
      );
      return;
    }

    const size = Math.max(Math.round((clientSize / scrollSize) * trackSize), MIN_THUMB_SIZE);
    const maxScroll = scrollSize - clientSize;
    const offset = Math.round((scrollPosition / maxScroll) * (trackSize - size));

    setMetrics((previous) =>
      previous.overflow && previous.size === size && previous.offset === offset
        ? previous
        : { overflow: true, size, offset },
    );
  }, [isVertical, viewportRef]);

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    measure();

    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    viewport.addEventListener('scroll', schedule, { passive: true });

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(schedule);
      observer.observe(viewport);
      for (const child of Array.from(viewport.children)) observer.observe(child);
    }

    let mutations: MutationObserver | undefined;
    if (typeof MutationObserver !== 'undefined') {
      mutations = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of Array.from(record.addedNodes)) {
            if (node instanceof Element) observer?.observe(node);
          }
          for (const node of Array.from(record.removedNodes)) {
            if (node instanceof Element) observer?.unobserve(node);
          }
        }
        schedule();
      });
      mutations.observe(viewport, { childList: true });
    }

    return () => {
      viewport.removeEventListener('scroll', schedule);
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      mutations?.disconnect();
    };
  }, [measure, viewportRef]);

  const scrollTo = (position: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (isVertical) viewport.scrollTop = position;
    else viewport.scrollLeft = position;
  };

  const scrollRatio = () => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return 0;
    const scrollSize = isVertical ? viewport.scrollHeight : viewport.scrollWidth;
    const clientSize = isVertical ? viewport.clientHeight : viewport.clientWidth;
    const trackSize = isVertical ? track.clientHeight : track.clientWidth;
    const travel = trackSize - metrics.size;
    return travel > 0 ? (scrollSize - clientSize) / travel : 0;
  };

  const handleThumbPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const viewport = viewportRef.current;
    if (!viewport) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      start: isVertical ? event.clientY : event.clientX,
      scroll: isVertical ? viewport.scrollTop : viewport.scrollLeft,
    };
    setDragging(true);
  };

  const handleThumbPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const current = isVertical ? event.clientY : event.clientX;
    scrollTo(drag.scroll + (current - drag.start) * scrollRatio());
  };

  const handleThumbPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const position = isVertical ? event.clientY - rect.top : event.clientX - rect.left;
    scrollTo((position - metrics.size / 2) * scrollRatio());
  };

  const visible =
    forceMount ||
    (metrics.overflow &&
      (type === 'always' ||
        type === 'auto' ||
        dragging ||
        (type === 'hover' && (hovering || scrolling)) ||
        (type === 'scroll' && scrolling)));

  const thumbStyle = isVertical
    ? { height: metrics.size, transform: `translateY(${metrics.offset}px)` }
    : { width: metrics.size, transform: `translateX(${metrics.offset}px)` };

  return (
    <div
      ref={setTrack}
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      data-state={visible ? 'visible' : 'hidden'}
      aria-hidden="true"
      onPointerDown={handleTrackPointerDown}
      className={cn(
        'absolute flex touch-none transition-opacity duration-150 select-none data-[state=hidden]:pointer-events-none data-[state=hidden]:opacity-0',
        isVertical
          ? 'end-0 top-0 h-full w-2.5 border-s border-s-transparent p-px'
          : 'start-0 bottom-0 h-2.5 w-full flex-col border-t border-t-transparent p-px',
        className,
      )}
      {...props}
    >
      <div
        data-slot="scroll-area-thumb"
        data-dragging={dragging ? '' : undefined}
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        onPointerUp={handleThumbPointerUp}
        onPointerCancel={handleThumbPointerUp}
        style={thumbStyle}
        className={cn(
          'bg-border hover:bg-muted-foreground/50 data-[dragging]:bg-muted-foreground/60 relative rounded-full transition-colors',
          isVertical ? 'w-full' : 'h-full',
        )}
      />
    </div>
  );
};

const ScrollArea = Object.assign(ScrollAreaRoot, {
  Bar: ScrollAreaBar,
});

export { ScrollArea, useScrollAreaContext };
export type {
  ScrollAreaProps,
  ScrollAreaBarProps,
  ScrollAreaType,
  ScrollAreaOrientation,
  ScrollAreaVariant,
};
