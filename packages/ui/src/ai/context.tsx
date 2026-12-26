'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { FloatingPortal, useFloating } from '../lib/floating';
import { floatingOrigin, floatingVariants, reveal } from '../lib/motion';
import { useLayer } from '../lib/overlay';
import { useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

const RADIUS = 7;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatTokens(tokens: number): string {
  if (tokens < 1000) return String(tokens);
  if (tokens < 1_000_000) return `${(tokens / 1000).toFixed(tokens < 10_000 ? 1 : 0)}K`;
  return `${(tokens / 1_000_000).toFixed(1)}M`;
}

interface ContextContextValue {
  maxTokens: number;
  usedTokens: number;
  percent: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  id: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const ContextContext = React.createContext<ContextContextValue | null>(null);

const useContextMeter = (): ContextContextValue => {
  const context = React.use(ContextContext);
  if (!context) {
    throw new Error('Context parts must be used within Context');
  }
  return context;
};

interface ContextProps extends React.ComponentProps<'div'> {
  maxTokens: number;
  usedTokens: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

type ContextTriggerProps = React.ComponentProps<'button'>;

interface ContextContentProps extends HTMLMotionProps<'div'> {
  side?: 'top' | 'bottom';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  children?: React.ReactNode;
}

type ContextHeaderProps = React.ComponentProps<'div'>;
type ContextBodyProps = React.ComponentProps<'div'>;
type ContextFooterProps = React.ComponentProps<'div'>;

interface ContextUsageProps extends React.ComponentProps<'div'> {
  label: React.ReactNode;
  tokens?: number;
  tone?: 'default' | 'muted' | 'success' | 'info' | 'warning';
}

const TONE_DOT: Record<NonNullable<ContextUsageProps['tone']>, string> = {
  default: 'bg-foreground',
  muted: 'bg-muted-foreground',
  success: 'bg-success',
  info: 'bg-info',
  warning: 'bg-warning',
};

const ContextRoot = ({
  className,
  maxTokens,
  usedTokens,
  open: controlledOpen,
  onOpenChange,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  children,
  ref,
  ...props
}: ContextProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: false,
    onChange: onOpenChange,
  });
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const layer = useLayer(open, false, contentRef);

  const transientRef = React.useRef(false);

  const peek = () => {
    if (open) return;
    transientRef.current = true;
    setOpen(true);
  };

  const dismiss = () => {
    transientRef.current = false;
    setOpen(false);
  };

  const toggle = React.useCallback(() => {
    const pinned = open && !transientRef.current;
    transientRef.current = false;
    setOpen(!pinned);
  }, [open, setOpen]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !layer.isTopmost()) return;
      event.preventDefault();
      transientRef.current = false;
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen, layer]);

  const setRootRef = useComposedRef<HTMLDivElement>(rootRef, ref);

  const safeMax = maxTokens > 0 ? maxTokens : 1;
  const percent = Math.min(Math.max(usedTokens / safeMax, 0), 1);

  const value = React.useMemo<ContextContextValue>(
    () => ({ maxTokens, usedTokens, percent, open, setOpen, toggle, id, rootRef, contentRef }),
    [maxTokens, usedTokens, percent, open, setOpen, toggle, id],
  );

  return (
    <ContextContext value={value}>
      <div
        data-slot="context"
        ref={setRootRef}
        data-state={open ? 'open' : 'closed'}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType === 'mouse') peek();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (event.pointerType === 'mouse') dismiss();
        }}
        onFocus={(event) => {
          onFocus?.(event);
          peek();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget as Node | null;
          if (event.currentTarget.contains(next) || contentRef.current?.contains(next)) return;
          dismiss();
        }}
        className={cn('relative inline-flex', className)}
        {...props}
      >
        {children}
      </div>
    </ContextContext>
  );
};

ContextRoot.displayName = 'Context';

const ContextTrigger = ({ className, children, onClick, ref, ...props }: ContextTriggerProps) => {
  const { percent, open, toggle, id, usedTokens, maxTokens } = useContextMeter();
  const rounded = Math.round(percent * 100);

  return (
    <button
      data-slot="context-trigger"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      aria-describedby={open ? `${id}-content` : undefined}
      aria-label={`${rounded}%, ${formatTokens(usedTokens)} of ${formatTokens(maxTokens)} tokens used`}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
      className={cn(
        'bg-card text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex h-8 items-center gap-1.5 rounded-full ps-1.5 pe-2.5 text-xs tabular-nums shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0">
            <circle cx="9" cy="9" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="2.5" />
            <circle
              cx="9"
              cy="9"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - percent)}
              transform="rotate(-90 9 9)"
            />
          </svg>
          <span>{rounded}%</span>
        </>
      )}
    </button>
  );
};

const ContextPanel = ({
  className,
  side: preferredSide = 'bottom',
  align = 'start',
  sideOffset = 8,
  style,
  children,
  ref,
  ...props
}: ContextContentProps) => {
  const { id, rootRef, contentRef } = useContextMeter();
  const shouldReduceMotion = useReducedMotion();
  const floating = useFloating({
    open: true,
    anchorRef: rootRef,
    floatingRef: contentRef,
    side: preferredSide,
    align,
    sideOffset,
  });
  const side = floating.side;

  const setRefs = useComposedRef<HTMLDivElement>(contentRef, ref);

  return (
    <motion.div
      ref={setRefs}
      id={`${id}-content`}
      data-slot="context-content"
      data-side={side}
      data-align={align}
      variants={shouldReduceMotion ? reveal : floatingVariants[side]}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ ...style, ...floating.style }}
      className={cn(
        'bg-popover text-popover-foreground z-500 w-64 max-w-[calc(100vw-2rem)] rounded-md p-4 shadow-md',
        'before:absolute before:inset-x-0 before:h-2 before:content-[""]',
        side === 'top' ? 'before:top-full' : 'before:bottom-full',
        floatingOrigin[side],
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

const ContextContent = (props: ContextContentProps) => {
  const { open } = useContextMeter();

  return (
    <FloatingPortal>
      <AnimatePresence>{open && <ContextPanel {...props} />}</AnimatePresence>
    </FloatingPortal>
  );
};

const ContextHeader = ({ className, children, ref, ...props }: ContextHeaderProps) => {
  const { usedTokens, maxTokens, percent } = useContextMeter();

  return (
    <div
      data-slot="context-header"
      ref={ref}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      {children ?? (
        <>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-foreground text-xs font-medium">
              {Math.round(percent * 100)}% of context used
            </span>
            <span className="text-muted-foreground text-[11px] tabular-nums">
              {formatTokens(usedTokens)} / {formatTokens(maxTokens)}
            </span>
          </div>
          <div className="bg-well dark:bg-border h-1 w-full overflow-hidden rounded-full inset-shadow-sm dark:inset-shadow-none">
            <div
              className="bg-foreground h-full rounded-full"
              style={{ width: `${percent * 100}%` }}
            />
          </div>
        </>
      )}
    </div>
  );
};

const ContextBody = ({ className, ref, ...props }: ContextBodyProps) => {
  return (
    <div
      data-slot="context-body"
      ref={ref}
      className={cn('mt-3 flex flex-col gap-1.5', className)}
      {...props}
    />
  );
};

const ContextFooter = ({ className, ref, ...props }: ContextFooterProps) => {
  return (
    <div
      data-slot="context-footer"
      ref={ref}
      className={cn(
        'border-border text-muted-foreground mt-3 border-t pt-2 text-[11px]',
        className,
      )}
      {...props}
    />
  );
};

const ContextUsage = ({
  className,
  label,
  tokens,
  tone = 'default',
  children,
  ref,
  ...props
}: ContextUsageProps) => {
  return (
    <div
      data-slot="context-usage"
      ref={ref}
      className={cn('flex items-center justify-between gap-2 text-xs', className)}
      {...props}
    >
      {children ?? (
        <>
          <span className="text-muted-foreground flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn('size-1.5 shrink-0 rounded-full', TONE_DOT[tone])}
            />
            <span className="truncate">{label}</span>
          </span>
          {tokens !== undefined && (
            <span className="text-foreground shrink-0 tabular-nums">{formatTokens(tokens)}</span>
          )}
        </>
      )}
    </div>
  );
};

const Context = Object.assign(ContextRoot, {
  Trigger: ContextTrigger,
  Content: ContextContent,
  Header: ContextHeader,
  Body: ContextBody,
  Footer: ContextFooter,
  Usage: ContextUsage,
});

export { Context, formatTokens, useContextMeter };
export type {
  ContextBodyProps,
  ContextContentProps,
  ContextFooterProps,
  ContextHeaderProps,
  ContextProps,
  ContextTriggerProps,
  ContextUsageProps,
};
