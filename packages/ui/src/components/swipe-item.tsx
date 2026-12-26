'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { useReducedMotion } from 'motion/react';

import { cn } from '../lib/cn';
import { resolveDirection, useDirection, type Direction } from '../lib/direction';
import { useSwipe, type SwipeSign } from '../lib/gesture';

type SwipeItemSide = 'start' | 'end';
type SwipeItemVariant = 'peel' | 'plain';

interface SwipeItemActionRecord {
  run: React.RefObject<() => void>;
}

interface SwipeItemContextValue {
  side: SwipeItemSide | null;
  variant: SwipeItemVariant;
  progress: number;
  register: (side: SwipeItemSide, action: SwipeItemActionRecord) => () => void;
  swipe: ReturnType<typeof useSwipe>;
  onTransitionEnd: (event: React.TransitionEvent<HTMLElement>) => void;
}

const SwipeItemContext = React.createContext<SwipeItemContextValue | null>(null);

function useSwipeItem(part: string) {
  const context = React.use(SwipeItemContext);
  if (!context) throw new Error(`${part} must be used within SwipeItem`);
  return context;
}

function sideOf(sign: SwipeSign, dir: Direction): SwipeItemSide {
  return sign > 0 === (dir === 'ltr') ? 'start' : 'end';
}

const SHARE = 0.5;
const SETTLE_FALLBACK_MS = 400;

interface SwipeItemProps extends React.ComponentProps<'div'> {
  disabled?: boolean;
  variant?: SwipeItemVariant;
  dir?: Direction;
}

function SwipeItemRoot({
  disabled,
  variant = 'peel',
  dir: dirProp,
  className,
  children,
  ref,
  ...props
}: SwipeItemProps) {
  const explicitDir = useDirection(dirProp);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [dir, setDir] = React.useState<Direction>(explicitDir ?? 'ltr');
  const [width, setWidth] = React.useState(0);
  const [actions, setActions] = React.useState<
    Partial<Record<SwipeItemSide, SwipeItemActionRecord>>
  >({});
  const pending = React.useRef<SwipeItemSide | null>(null);
  const settleTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  React.useLayoutEffect(() => {
    setDir(resolveDirection(rootRef.current, explicitDir));
  }, [explicitDir]);

  const register = React.useCallback((side: SwipeItemSide, action: SwipeItemActionRecord) => {
    setActions((current) => ({ ...current, [side]: action }));
    return () =>
      setActions((current) => {
        if (current[side] !== action) return current;
        const next = { ...current };
        delete next[side];
        return next;
      });
  }, []);

  const swipe = useSwipe({
    share: SHARE,
    disabled,
    canSwipe: (sign) => Boolean(actions[sideOf(sign, dir)]),
    onCommit: (sign) => {
      pending.current = sideOf(sign, dir);
      settleTimer.current = setTimeout(settle, shouldReduceMotion ? 0 : SETTLE_FALLBACK_MS);
    },
  });

  function settle() {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = null;
    const side = pending.current;
    pending.current = null;
    if (!side) return;
    actions[side]?.run.current();
    swipe.reset();
  }

  React.useEffect(
    () => () => {
      if (settleTimer.current) clearTimeout(settleTimer.current);
    },
    [],
  );

  const onTransitionEnd = (event: React.TransitionEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (pending.current) settle();
  };

  const { offset } = swipe;
  const side = offset === 0 ? null : sideOf(offset > 0 ? 1 : -1, dir);

  React.useLayoutEffect(() => {
    if (offset !== 0 && rootRef.current) setWidth(rootRef.current.offsetWidth);
  }, [offset]);
  const progress = width > 0 ? Math.abs(offset) / (width * SHARE) : 0;

  return (
    <SwipeItemContext value={{ side, variant, progress, register, swipe, onTransitionEnd }}>
      <div
        ref={rootRef}
        dir={dirProp}
        data-slot="swipe-item"
        data-variant={variant}
        data-state={swipe.swiping ? 'swiping' : side ? 'settling' : 'idle'}
        data-disabled={disabled ? '' : undefined}
        className={cn('relative isolate overflow-hidden', className)}
        {...props}
      >
        {children}
      </div>
    </SwipeItemContext>
  );
}

const swipeItemActionVariants = cva(
  'absolute inset-0 -z-10 flex items-center px-5 text-sm font-medium',
  {
    variants: {
      tone: {
        primary: 'bg-primary text-primary-foreground',
        destructive: 'bg-destructive text-destructive-foreground',
        neutral: 'bg-inverse text-inverse-foreground',
      },
      side: {
        start: 'justify-start',
        end: 'justify-end',
      },
    },
    defaultVariants: { tone: 'primary', side: 'start' },
  },
);

interface SwipeItemActionProps
  extends
    Omit<React.ComponentProps<'div'>, 'children'>,
    VariantProps<typeof swipeItemActionVariants> {
  side: SwipeItemSide;
  label: React.ReactNode;
  releaseLabel?: React.ReactNode;
  icon?: React.ReactNode;
  onAction: () => void;
}

function SwipeItemAction({
  side,
  label,
  releaseLabel,
  icon,
  tone,
  onAction,
  className,
  ...props
}: SwipeItemActionProps) {
  const { side: revealed, progress, register } = useSwipeItem('SwipeItem.Action');
  const run = React.useRef(onAction);

  React.useEffect(() => {
    run.current = onAction;
  });

  React.useEffect(() => register(side, { run }), [register, side]);

  const active = revealed === side;
  const armed = active && progress >= 1;

  return (
    <div
      aria-hidden="true"
      data-slot="swipe-item-action"
      data-side={side}
      data-state={active ? 'active' : 'inactive'}
      data-armed={armed ? '' : undefined}
      className={cn(swipeItemActionVariants({ tone, side }), !active && 'invisible', className)}
      style={{ opacity: active ? Math.min(1, progress * 2) : 0 }}
      {...props}
    >
      <span
        className={cn(
          'ease-snappy flex items-center gap-2 transition-transform duration-360 motion-reduce:transition-none [&_svg]:size-5 [&_svg]:shrink-0',
          armed && 'scale-110',
        )}
      >
        {icon}
        {armed ? (releaseLabel ?? label) : label}
      </span>
    </div>
  );
}

const CURL_MAX = 34;
const CURL_RATIO = 0.42;

function curlStyle(offset: number): React.CSSProperties {
  const peeled = Math.abs(offset);
  const edge = Math.max(0, peeled - 1);
  return {
    width: Math.min(CURL_MAX, peeled * CURL_RATIO),
    transform: `translateX(${offset > 0 ? edge : -edge}px)`,
    ...(offset > 0 ? { left: 0 } : { right: 0 }),
  };
}

const CURL_TRANSITION =
  'ease-snappy transition-[transform,width] duration-360 motion-reduce:transition-none';

function SwipeItemCurl({ offset, swiping }: { offset: number; swiping: boolean }) {
  const [towards, setTowards] = React.useState<1 | -1>(-1);
  const next = offset === 0 ? towards : offset > 0 ? 1 : -1;
  if (next !== towards) setTowards(next);

  return (
    <span
      aria-hidden="true"
      data-slot="swipe-item-curl"
      data-peeled={offset !== 0 ? '' : undefined}
      style={curlStyle(offset === 0 ? next * 0.001 : offset)}
      className={cn(
        'pointer-events-none absolute inset-y-0 [--curl-dark:color-mix(in_oklab,var(--foreground)_28%,var(--card))] [--curl-dim:color-mix(in_oklab,var(--foreground)_12%,var(--card))]',
        next > 0
          ? 'bg-[linear-gradient(270deg,var(--curl-dark),var(--card)_45%,var(--curl-dim))] shadow-[-4px_0_8px_rgb(0_0_0/0.25)]'
          : 'bg-[linear-gradient(90deg,var(--curl-dark),var(--card)_45%,var(--curl-dim))] shadow-[4px_0_8px_rgb(0_0_0/0.25)]',
        !swiping && CURL_TRANSITION,
      )}
    />
  );
}

type SwipeItemContentProps = React.ComponentProps<'div'>;

function SwipeItemContent({
  className,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  onTransitionEnd,
  ...props
}: SwipeItemContentProps) {
  const { swipe, variant, onTransitionEnd: settle } = useSwipeItem('SwipeItem.Content');
  const { handlers, offset, swiping } = swipe;
  const peel = variant === 'peel';
  const place: React.CSSProperties = peel
    ? { clipPath: `inset(0px ${Math.max(0, -offset)}px 0px ${Math.max(0, offset)}px)` }
    : { transform: offset ? `translateX(${offset}px)` : undefined };

  const content = (
    <div
      data-slot="swipe-item-content"
      className={cn(
        'bg-card relative touch-pan-y',
        !swiping && 'ease-snappy duration-360 motion-reduce:transition-none',
        !swiping && (peel ? 'transition-[clip-path]' : 'transition-transform'),
        !peel && offset !== 0 && 'shadow-md',
        className,
      )}
      style={{ ...style, ...place }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        handlers.onPointerDown(event);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        handlers.onPointerMove(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        handlers.onPointerUp(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        handlers.onPointerCancel(event);
      }}
      onClickCapture={(event) => {
        handlers.onClickCapture(event);
        onClickCapture?.(event);
      }}
      onTransitionEnd={(event) => {
        onTransitionEnd?.(event);
        settle(event);
      }}
      {...props}
    />
  );

  if (!peel) return content;

  return (
    <>
      {content}
      <SwipeItemCurl offset={offset} swiping={swiping} />
    </>
  );
}

SwipeItemRoot.displayName = 'SwipeItem';

const SwipeItem = Object.assign(SwipeItemRoot, {
  Action: SwipeItemAction,
  Content: SwipeItemContent,
});

export { SwipeItem, swipeItemActionVariants };
export type {
  SwipeItemActionProps,
  SwipeItemContentProps,
  SwipeItemProps,
  SwipeItemSide,
  SwipeItemVariant,
};
