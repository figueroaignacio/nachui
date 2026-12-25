'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { FloatingPortal, useFloating } from '../lib/floating';
import { floatingOrigin, floatingVariants, reveal } from '../lib/motion';
import { getFocusable, useLayer } from '../lib/overlay';
import { joinIds, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

const TOOLTIP_ARROW_CLASSES = {
  top: '-bottom-1 left-1/2 -translate-x-1/2',
  bottom: '-top-1 left-1/2 -translate-x-1/2',
  left: '-right-1 top-1/2 -translate-y-1/2',
  right: '-left-1 top-1/2 -translate-y-1/2',
} as const;

const TOOLTIP_STYLE = { willChange: 'opacity, transform, filter' } as const;

const CLOSE_DELAY = 100;
const LONG_PRESS_DELAY = 500;
const ARROW_INSET = 8;

type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

interface TooltipContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  delayDuration: number;
  id: string;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  schedule: (open: boolean, delay: number) => void;
  cancel: () => void;
  trackPointer: (type: string | null) => void;
  openOnFocus: () => void;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

const useTooltip = () => {
  const context = React.use(TooltipContext);
  if (!context) {
    throw new Error('Tooltip parts must be used within Tooltip');
  }
  return context;
};

interface TooltipProps {
  children: React.ReactNode;
  delayDuration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const TooltipRoot = ({
  children,
  delayDuration = 200,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: TooltipProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const id = React.useId();
  const triggerRef = React.useRef<HTMLElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerTypeRef = React.useRef<string | null>(null);
  const layer = useLayer(open, false, contentRef);

  const cancel = React.useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const schedule = React.useCallback(
    (next: boolean, delay: number) => {
      cancel();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setOpen(next);
      }, delay);
    },
    [cancel, setOpen],
  );

  const trackPointer = React.useCallback((type: string | null) => {
    pointerTypeRef.current = type;
  }, []);

  const openOnFocus = React.useCallback(() => {
    if (pointerTypeRef.current === 'touch') return;
    cancel();
    setOpen(true);
  }, [cancel, setOpen]);

  React.useEffect(() => cancel, [cancel]);

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || contentRef.current?.contains(target)) return;
      cancel();
      setOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !layer.isTopmost()) return;
      event.preventDefault();
      cancel();
      setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, setOpen, cancel, layer]);

  const contextValue = React.useMemo(
    () => ({
      open,
      setOpen,
      delayDuration,
      id,
      triggerRef,
      contentRef,
      schedule,
      cancel,
      trackPointer,
      openOnFocus,
    }),
    [open, setOpen, delayDuration, id, schedule, cancel, trackPointer, openOnFocus],
  );

  return (
    <TooltipContext value={contextValue}>
      <span className="relative inline-flex h-fit w-fit items-center justify-center">
        {children}
      </span>
    </TooltipContext>
  );
};

interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean;
}

function TooltipTrigger({ children, asChild = false, className, ...props }: TooltipTriggerProps) {
  const {
    open,
    setOpen,
    delayDuration,
    id,
    triggerRef,
    schedule,
    cancel,
    trackPointer,
    openOnFocus,
  } = useTooltip();
  const [nestedTarget, setNestedTarget] = React.useState<HTMLElement | null>(null);

  const wrapperRef = React.useCallback(
    (node: HTMLSpanElement | null) => {
      triggerRef.current = node;
      setNestedTarget(node ? (getFocusable(node)[0] ?? null) : null);
    },
    [triggerRef],
  );

  React.useEffect(() => {
    if (!open || !nestedTarget) return;
    const previous = nestedTarget.getAttribute('aria-describedby');
    nestedTarget.setAttribute('aria-describedby', previous ? `${previous} ${id}` : id);
    return () => {
      if (previous === null) nestedTarget.removeAttribute('aria-describedby');
      else nestedTarget.setAttribute('aria-describedby', previous);
    };
  }, [open, nestedTarget, id]);

  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLElement>(triggerRef, slot?.props.ref);

  const handlers: React.DOMAttributes<HTMLElement> = {
    onPointerEnter: (event) => {
      if (event.pointerType !== 'touch') schedule(true, delayDuration);
      props.onPointerEnter?.(event);
    },
    onPointerLeave: (event) => {
      if (event.pointerType !== 'touch') schedule(false, CLOSE_DELAY);
      else if (!open) cancel();
      props.onPointerLeave?.(event);
    },
    onPointerDown: (event) => {
      trackPointer(event.pointerType);
      if (event.pointerType === 'touch') schedule(true, LONG_PRESS_DELAY);
      props.onPointerDown?.(event);
    },
    onPointerUp: (event) => {
      if (event.pointerType === 'touch' && !open) cancel();
      props.onPointerUp?.(event);
    },
    onPointerCancel: (event) => {
      if (event.pointerType === 'touch' && !open) cancel();
      props.onPointerCancel?.(event);
    },
    onClick: (event) => {
      trackPointer(null);
      props.onClick?.(event);
    },
    onFocus: (event) => {
      openOnFocus();
      props.onFocus?.(event);
    },
    onBlur: (event) => {
      cancel();
      setOpen(false);
      props.onBlur?.(event);
    },
  };

  if (slot) {
    const describedBy =
      (slot.props['aria-describedby'] as string | undefined) ?? props['aria-describedby'];

    return React.cloneElement(slot, {
      ...mergeSlotProps({ ...props, ...handlers, className }, slot.props),
      'aria-describedby': open ? joinIds(describedBy, id) : describedBy,
      ref: setSlot,
    });
  }

  const describedBy =
    open && !nestedTarget ? joinIds(props['aria-describedby'], id) : props['aria-describedby'];

  return (
    <span
      data-slot="tooltip-trigger"
      tabIndex={nestedTarget ? undefined : 0}
      className={cn('cursor-pointer', className)}
      {...props}
      {...handlers}
      aria-describedby={describedBy}
      ref={wrapperRef}
    >
      {children}
    </span>
  );
}

interface TooltipContentProps extends HTMLMotionProps<'div'> {
  side?: TooltipSide;
  sideOffset?: number;
  children?: React.ReactNode;
}

const TooltipPanel = ({
  side: preferredSide = 'top',
  sideOffset = 4,
  className,
  children,
  style,
  onPointerEnter,
  onPointerLeave,
  ref,
  ...props
}: TooltipContentProps) => {
  const { id, triggerRef, contentRef, schedule, cancel } = useTooltip();
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const shouldReduceMotion = useReducedMotion();
  const arrowRef = React.useRef<HTMLSpanElement>(null);
  const floating = useFloating({
    open: true,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side: preferredSide,
    sideOffset,
  });
  const side = floating.side;
  const top = floating.style.top;
  const left = floating.style.left;

  React.useLayoutEffect(() => {
    const arrow = arrowRef.current;
    const content = contentRef.current;
    const anchor = triggerRef.current;
    if (!arrow || !content || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const vertical = side === 'top' || side === 'bottom';
    const size = vertical ? content.offsetWidth : content.offsetHeight;
    const center = vertical
      ? rect.left + rect.width / 2 - Number(left)
      : rect.top + rect.height / 2 - Number(top);
    const offset = Math.min(
      Math.max(center, ARROW_INSET),
      Math.max(ARROW_INSET, size - ARROW_INSET),
    );
    arrow.style.left = vertical ? `${offset}px` : '';
    arrow.style.top = vertical ? '' : `${offset}px`;
  }, [side, top, left, contentRef, triggerRef]);

  return (
    <motion.div
      data-slot="tooltip-content"
      ref={setContent}
      id={id}
      role="tooltip"
      data-side={side}
      variants={shouldReduceMotion ? reveal : floatingVariants[side]}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ ...TOOLTIP_STYLE, ...style, ...floating.style }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        cancel();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (event.pointerType !== 'touch') schedule(false, CLOSE_DELAY);
      }}
      className={cn(
        'bg-foreground text-background z-500 w-max max-w-[min(20rem,calc(100vw-2rem))] rounded-sm px-2.5 py-1 text-xs whitespace-normal',
        floatingOrigin[side],
        className,
      )}
      {...props}
    >
      <span
        ref={arrowRef}
        aria-hidden="true"
        className={cn(
          'bg-foreground absolute size-2 rotate-45 rounded-[1px]',
          TOOLTIP_ARROW_CLASSES[side],
        )}
      />
      {children as React.ReactNode}
    </motion.div>
  );
};

const TooltipContent = (props: TooltipContentProps) => {
  const { open } = useTooltip();

  return (
    <FloatingPortal>
      <AnimatePresence>{open && <TooltipPanel {...props} />}</AnimatePresence>
    </FloatingPortal>
  );
};

TooltipRoot.displayName = 'Tooltip';

const Tooltip = Object.assign(TooltipRoot, {
  Trigger: TooltipTrigger,
  Content: TooltipContent,
});

const TooltipProvider = Tooltip;

export { Tooltip, TooltipProvider };
export type { TooltipProps, TooltipTriggerProps, TooltipContentProps, TooltipSide };
