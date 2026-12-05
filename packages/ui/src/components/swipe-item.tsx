'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { useReducedMotion } from 'motion/react';

import { cn } from '../lib/cn';
import { resolveDirection, useDirection, type Direction } from '../lib/direction';
import { useSwipe, type SwipeSign } from '../lib/gesture';

type SwipeItemSide = 'start' | 'end';

interface SwipeItemActionRecord {
  run: React.RefObject<() => void>;
}

interface SwipeItemContextValue {
  side: SwipeItemSide | null;
  progress: number;
  register: (side: SwipeItemSide, action: SwipeItemActionRecord) => () => void;
  swipe: ReturnType<typeof useSwipe>;
  onTransitionEnd: (event: React.TransitionEvent<HTMLElement>) => void;
}

const SwipeItemContext = React.createContext<SwipeItemContextValue | null>(null);

function useSwipeItem(part: string) {
  const context = React.use(SwipeItemContext);
  if (!context) throw new Error(`${part} must be used within <SwipeItem>`);
  return context;
}

function sideOf(sign: SwipeSign, dir: Direction): SwipeItemSide {
  return sign > 0 === (dir === 'ltr') ? 'start' : 'end';
}

const SHARE = 0.5;
const SETTLE_FALLBACK_MS = 400;

interface SwipeItemProps extends React.HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  dir?: Direction;
  ref?: React.Ref<HTMLDivElement>;
}

function SwipeItemRoot({
  disabled,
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
    <SwipeItemContext value={{ side, progress, register, swipe, onTransitionEnd }}>
      <div
        ref={rootRef}
        dir={dirProp}
        data-slot="swipe-item"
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
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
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

interface SwipeItemContentProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
}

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
  const { swipe, onTransitionEnd: settle } = useSwipeItem('SwipeItem.Content');
  const { handlers, offset, swiping } = swipe;

  return (
    <div
      data-slot="swipe-item-content"
      className={cn(
        'bg-card relative touch-pan-y',
        !swiping && 'ease-snappy transition-transform duration-360 motion-reduce:transition-none',
        offset !== 0 && 'shadow-md',
        className,
      )}
      style={{ ...style, transform: offset ? `translateX(${offset}px)` : undefined }}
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
}

const SwipeItem = Object.assign(SwipeItemRoot, {
  Action: SwipeItemAction,
  Content: SwipeItemContent,
});

export { SwipeItem, swipeItemActionVariants };
export type { SwipeItemActionProps, SwipeItemContentProps, SwipeItemProps, SwipeItemSide };
