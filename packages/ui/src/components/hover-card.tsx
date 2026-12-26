'use client';

import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { FloatingPortal, useFloating } from '../lib/floating';
import { reveal } from '../lib/motion';
import { getFocusable, nextFocusableAfter, useLayer } from '../lib/overlay';
import { mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type HoverCardSide = 'top' | 'bottom' | 'left' | 'right';
type HoverCardAlign = 'start' | 'center' | 'end';

const OFFSETS: Record<HoverCardSide, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
};

const settle: Variants = {
  hidden: (side: HoverCardSide) => ({ opacity: 0, ...OFFSETS[side] }),
  visible: { opacity: 1, x: 0, y: 0, transition: { duration: 0.16, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

interface HoverCardContextValue {
  open: boolean;
  id: string;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  openNow: () => void;
  closeNow: () => void;
  trackPointer: (type: string) => void;
  openOnFocus: () => void;
  toggleOnTap: () => void;
  focusContent: () => boolean;
  isInside: (node: Node | null) => boolean;
  rootRef: React.RefObject<HTMLElement | null>;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null);

function useHoverCardContext(): HoverCardContextValue {
  const context = React.use(HoverCardContext);
  if (!context) throw new Error('HoverCard parts must be used within HoverCard');
  return context;
}

interface HoverCardProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
}

const HoverCardRoot = ({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 500,
  closeDelay = 200,
}: HoverCardProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const triggerRef = React.useRef<HTMLElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const pointerTypeRef = React.useRef<string | null>(null);
  const layer = useLayer(open, false, contentRef);

  const clearTimer = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const scheduleOpen = React.useCallback(() => {
    clearTimer();
    timer.current = setTimeout(() => setOpen(true), openDelay);
  }, [clearTimer, openDelay, setOpen]);

  const scheduleClose = React.useCallback(() => {
    clearTimer();
    timer.current = setTimeout(() => setOpen(false), closeDelay);
  }, [clearTimer, closeDelay, setOpen]);

  const openNow = React.useCallback(() => {
    clearTimer();
    setOpen(true);
  }, [clearTimer, setOpen]);

  const closeNow = React.useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [clearTimer, setOpen]);

  const trackPointer = React.useCallback((type: string) => {
    pointerTypeRef.current = type;
  }, []);

  const openOnFocus = React.useCallback(() => {
    if (pointerTypeRef.current !== 'touch') openNow();
  }, [openNow]);

  const toggleOnTap = React.useCallback(() => {
    const touched = pointerTypeRef.current === 'touch';
    pointerTypeRef.current = null;
    if (!touched) return;
    clearTimer();
    setOpen((current) => !current);
  }, [clearTimer, setOpen]);

  const focusContent = React.useCallback(() => {
    const first = contentRef.current ? getFocusable(contentRef.current)[0] : undefined;
    first?.focus();
    return Boolean(first);
  }, []);

  const isInside = React.useCallback(
    (node: Node | null) =>
      Boolean(node && (rootRef.current?.contains(node) || contentRef.current?.contains(node))),
    [],
  );

  React.useEffect(() => clearTimer, [clearTimer]);

  React.useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !layer.isTopmost()) return;
      event.preventDefault();
      closeNow();
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (isInside(target) || layer.isInsideUpperLayer(target)) return;
      closeNow();
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open, closeNow, isInside, layer]);

  const context = React.useMemo(
    () => ({
      open,
      id,
      scheduleOpen,
      scheduleClose,
      openNow,
      closeNow,
      trackPointer,
      openOnFocus,
      toggleOnTap,
      focusContent,
      isInside,
      rootRef,
      triggerRef,
      contentRef,
    }),
    [
      open,
      id,
      scheduleOpen,
      scheduleClose,
      openNow,
      closeNow,
      trackPointer,
      openOnFocus,
      toggleOnTap,
      focusContent,
      isInside,
    ],
  );

  return (
    <HoverCardContext value={context}>
      <span ref={rootRef} className="relative inline-flex">
        {children}
      </span>
    </HoverCardContext>
  );
};
HoverCardRoot.displayName = 'HoverCard';

interface HoverCardTriggerProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean;
  ref?: React.Ref<HTMLElement>;
}

const HoverCardTrigger = ({
  asChild = false,
  children,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onPointerDown,
  onClick,
  onKeyDown,
  ref,
  ...props
}: HoverCardTriggerProps) => {
  const {
    open,
    id,
    scheduleOpen,
    scheduleClose,
    trackPointer,
    openOnFocus,
    toggleOnTap,
    focusContent,
    isInside,
    triggerRef,
  } = useHoverCardContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setTrigger = useComposedRef<HTMLElement>(triggerRef, ref);
  const setSlot = useComposedRef<HTMLElement>(setTrigger, slot?.props.ref);

  const handlers = {
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      onPointerEnter?.(event);
      if (event.pointerType !== 'touch') scheduleOpen();
    },
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
      onPointerLeave?.(event);
      if (event.pointerType !== 'touch') scheduleClose();
    },
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      onPointerDown?.(event);
      trackPointer(event.pointerType);
    },
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(event);
      toggleOnTap();
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      onFocus?.(event);
      openOnFocus();
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      onBlur?.(event);
      if (isInside(event.relatedTarget as Node | null)) return;
      scheduleClose();
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== 'Tab' || event.shiftKey || !open) return;
      if (focusContent()) event.preventDefault();
    },
  };

  const shared = {
    'data-slot': 'hover-card-trigger',
    'data-state': open ? 'open' : 'closed',
    'aria-describedby': open ? id : undefined,
  };

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps({ tabIndex: 0, ...props, ...handlers, className }, slot.props),
      ...shared,
      ref: setSlot,
    });
  }

  return (
    <span
      ref={setTrigger as React.Ref<HTMLSpanElement>}
      tabIndex={0}
      className={cn(
        'decoration-border-interactive data-[state=open]:decoration-foreground inline-flex cursor-default underline decoration-dotted underline-offset-4 data-[state=open]:decoration-solid',
        className,
      )}
      {...shared}
      {...handlers}
      {...props}
    >
      {children}
    </span>
  );
};

interface HoverCardContentProps extends HTMLMotionProps<'div'> {
  side?: HoverCardSide;
  align?: HoverCardAlign;
  sideOffset?: number;
  children?: React.ReactNode;
}

const HoverCardPanel = ({
  side: preferredSide = 'bottom',
  align = 'center',
  sideOffset = 8,
  className,
  children,
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: HoverCardContentProps) => {
  const { id, openNow, scheduleClose, isInside, triggerRef, contentRef } = useHoverCardContext();
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const shouldReduceMotion = useReducedMotion();
  const floating = useFloating({
    open: true,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side: preferredSide,
    align,
    sideOffset,
  });
  const side = floating.side;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab') return;
    const content = contentRef.current;
    const trigger = triggerRef.current;
    if (!content || !trigger) return;
    const focusable = getFocusable(content);
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === focusable[0]) {
        event.preventDefault();
        trigger.focus();
      }
      return;
    }

    if (active === focusable[focusable.length - 1]) {
      const next = nextFocusableAfter(trigger, content);
      if (!next) return;
      event.preventDefault();
      next.focus();
    }
  };

  return (
    <motion.div
      ref={setContent}
      id={id}
      data-slot="hover-card-content"
      data-side={side}
      data-align={align}
      custom={side}
      variants={shouldReduceMotion ? reveal : settle}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ ...style, ...floating.style }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== 'touch') openNow();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (event.pointerType !== 'touch') scheduleClose();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        openNow();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (isInside(event.relatedTarget as Node | null)) return;
        scheduleClose();
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        'bg-popover text-popover-foreground z-500 max-h-(--available-height) w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg p-4 text-sm shadow-md outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

const HoverCardContent = (props: HoverCardContentProps) => {
  const { open } = useHoverCardContext();

  return (
    <FloatingPortal>
      <AnimatePresence>{open && <HoverCardPanel {...props} />}</AnimatePresence>
    </FloatingPortal>
  );
};

const HoverCard = Object.assign(HoverCardRoot, {
  Trigger: HoverCardTrigger,
  Content: HoverCardContent,
});

export { HoverCard, useHoverCardContext };
export type {
  HoverCardProps,
  HoverCardTriggerProps,
  HoverCardContentProps,
  HoverCardSide,
  HoverCardAlign,
};
