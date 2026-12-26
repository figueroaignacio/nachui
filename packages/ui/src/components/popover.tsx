'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { FloatingPortal, useFloating } from '../lib/floating';
import { floatingOrigin, floatingVariants, reveal, still } from '../lib/motion';
import { getFocusable, nextFocusableAfter, useLayer } from '../lib/overlay';
import { chain, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function XIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 6.5l11 11" />
      <path d="M17.5 6.5l-11 11" />
    </svg>
  );
}

const POPOVER_STYLE = { willChange: 'opacity, transform, filter' } as const;

type PopoverSide = 'top' | 'bottom' | 'left' | 'right';

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  close: () => void;
  focusContent: () => boolean;
  id: string;
  triggerId: string | undefined;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

const usePopoverContext = () => {
  const context = React.use(PopoverContext);
  if (!context) {
    throw new Error('Popover parts must be used within Popover');
  }
  return context;
};

interface PopoverProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const PopoverRoot = ({
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: PopoverProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();
  const containerRef = React.useRef<HTMLSpanElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [triggerId, setTriggerId] = React.useState<string | undefined>(undefined);
  const layer = useLayer(open, false, contentRef);

  const registerTrigger = React.useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    setTriggerId(node?.id || undefined);
  }, []);

  const close = React.useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, [setOpen]);

  const focusContent = React.useCallback(() => {
    const content = contentRef.current;
    if (!content) return false;
    (getFocusable(content)[0] ?? content).focus();
    return true;
  }, []);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (containerRef.current?.contains(target)) return;
      if (contentRef.current?.contains(target)) return;
      if (layer.isInsideUpperLayer(target)) return;
      setOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !layer.isTopmost()) return;
      event.preventDefault();
      close();
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, setOpen, close, layer]);

  const context = React.useMemo(
    () => ({
      open,
      setOpen,
      close,
      focusContent,
      id,
      triggerId,
      registerTrigger,
      triggerRef,
      contentRef,
    }),
    [open, setOpen, close, focusContent, id, triggerId, registerTrigger],
  );

  return (
    <PopoverContext value={context}>
      <span ref={containerRef} className="relative inline-flex">
        {children}
      </span>
    </PopoverContext>
  );
};

interface PopoverTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

const PopoverTrigger = ({
  asChild,
  onClick,
  onKeyDown,
  children,
  className,
  style,
  ref,
  ...props
}: PopoverTriggerProps) => {
  const { open, setOpen, close, focusContent, id, registerTrigger } = usePopoverContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setTrigger = useComposedRef<HTMLButtonElement>(registerTrigger, ref);
  const setSlot = useComposedRef<HTMLButtonElement>(setTrigger, slot?.props.ref);
  const handleClick = chain(onClick, () => (open ? close() : setOpen(true)));

  const handleKeyDown = chain(onKeyDown, (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Tab' && !event.shiftKey && open && focusContent()) event.preventDefault();
  });

  const shared = {
    id: props.id ?? `${id}-trigger`,
    'aria-expanded': open,
    'aria-haspopup': 'dialog' as const,
    'aria-controls': open ? id : undefined,
    'data-state': open ? 'open' : 'closed',
  };

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps(
        { ...props, className, style, onClick: handleClick, onKeyDown: handleKeyDown },
        slot.props,
      ),
      ...shared,
      id: (slot.props.id as string | undefined) ?? shared.id,
      ref: setSlot,
    });
  }

  return (
    <button
      data-slot="popover-trigger"
      type="button"
      className={className}
      style={style}
      {...props}
      {...shared}
      ref={setTrigger}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
};

const PopoverClose = ({
  asChild,
  onClick,
  children,
  className,
  style,
  ref,
  ...props
}: React.ComponentProps<'button'> & {
  asChild?: boolean;
}) => {
  const { close } = usePopoverContext();

  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);
  const handleClick = chain(onClick, close);

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps({ ...props, className, style, onClick: handleClick }, slot.props),
      ref: setSlot,
    });
  }

  return (
    <button
      data-slot="popover-close"
      type="button"
      className={className}
      style={style}
      {...props}
      ref={ref}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};

type PopoverVariant = 'fold' | 'plain';

type FoldPhase = 'folding' | 'landed' | 'flat';

const HALF_CLIP = {
  down: 'inset(-48px -48px 50% -48px)',
  up: 'inset(50% -48px -48px -48px)',
};

const CREASE =
  'bg-[image:linear-gradient(transparent_50%,color-mix(in_oklab,var(--foreground)_7%,transparent)_50%,transparent_calc(50%+22px))]';

interface PopoverFlapProps {
  position: React.CSSProperties;
  width: number;
  height: number;
  upward: boolean;
  phase: FoldPhase;
  onPhase: (phase: FoldPhase) => void;
}

const PopoverFlap = ({ position, width, height, upward, phase, onPhase }: PopoverFlapProps) => {
  const half = height / 2;
  const landed = phase === 'landed';

  return (
    <motion.div
      aria-hidden="true"
      data-slot="popover-flap"
      initial={{ rotateX: upward ? 178 : -178 }}
      animate={landed ? { rotateX: 0, opacity: 0 } : { rotateX: 0, opacity: 1 }}
      exit={{ opacity: 0, transition: still }}
      transition={
        landed ? { duration: 0.14, ease: 'easeOut' } : { duration: 0.3, ease: [0.3, 0.1, 0.3, 1] }
      }
      onAnimationComplete={() => onPhase(landed ? 'flat' : 'landed')}
      transformTemplate={(_, generated) => `perspective(900px) ${generated}`}
      style={{
        position: 'fixed',
        left: position.left,
        top: Number(position.top) + (upward ? 0 : half),
        width,
        height: half,
        transformOrigin: upward ? '50% 100%' : '50% 0%',
      }}
      className={cn(
        'bg-popover pointer-events-none z-500 shadow-md',
        upward ? 'rounded-t-md' : 'rounded-b-md',
      )}
    />
  );
};

interface PopoverContentProps extends HTMLMotionProps<'div'> {
  variant?: PopoverVariant;
  side?: PopoverSide;
  sideOffset?: number;
  children?: React.ReactNode;
  showClose?: boolean;
  closeLabel?: string;
}

const PopoverPanel = ({
  side: preferredSide = 'bottom',
  sideOffset = 4,
  variant = 'fold',
  className,
  children,
  showClose = false,
  closeLabel = 'Close',
  style,
  onKeyDown,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: PopoverContentProps) => {
  const { id, close, setOpen, triggerId, triggerRef, contentRef } = usePopoverContext();
  const setContent = useComposedRef<HTMLDivElement>(contentRef, ref);
  const shouldReduceMotion = useReducedMotion();
  const floating = useFloating({
    open: true,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side: preferredSide,
    sideOffset,
  });
  const side = floating.side;
  const folded = variant === 'fold';
  const upward = side === 'top';
  const [phase, setPhase] = React.useState<FoldPhase>('folding');
  const unfolding =
    folded && !shouldReduceMotion && phase !== 'flat' && floating.floatingHeight > 0;

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      contentRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [contentRef]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab') return;
    const content = contentRef.current;
    const trigger = triggerRef.current;
    if (!content || !trigger) return;

    const focusable = getFocusable(content);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === content || active === first || !first) {
        event.preventDefault();
        trigger.focus();
      }
      return;
    }

    if (active === last || !last) {
      event.preventDefault();
      setOpen(false);
      (nextFocusableAfter(trigger, content) ?? trigger).focus();
    }
  };

  const panel = (
    <motion.div
      data-slot="popover-content"
      data-variant={variant}
      ref={setContent}
      id={id}
      role="dialog"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (ariaLabel ? undefined : triggerId)}
      tabIndex={-1}
      data-side={side}
      variants={shouldReduceMotion || folded ? reveal : floatingVariants[side]}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{
        ...POPOVER_STYLE,
        ...style,
        ...floating.style,
        clipPath:
          unfolding && phase === 'folding' ? HALF_CLIP[upward ? 'up' : 'down'] : style?.clipPath,
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        'bg-popover text-popover-foreground z-500 max-h-(--available-height) w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-md p-4 shadow-md outline-none',
        floatingOrigin[side],
        folded && CREASE,
        className,
      )}
      {...props}
    >
      {children}
      {showClose && (
        <button
          type="button"
          onClick={close}
          className="ring-offset-background focus-visible:ring-ring absolute end-1 top-1 rounded-md p-2 opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <XIcon className="h-4 w-4" size={16} />
          <span className="sr-only">{closeLabel}</span>
        </button>
      )}
    </motion.div>
  );

  return (
    <>
      {panel}
      {unfolding && (
        <PopoverFlap
          position={floating.style}
          width={floating.floatingWidth}
          height={floating.floatingHeight}
          upward={upward}
          phase={phase}
          onPhase={setPhase}
        />
      )}
    </>
  );
};

const PopoverContent = (props: PopoverContentProps) => {
  const { open } = usePopoverContext();

  return (
    <FloatingPortal>
      <AnimatePresence>{open && <PopoverPanel {...props} />}</AnimatePresence>
    </FloatingPortal>
  );
};
PopoverRoot.displayName = 'Popover';

const Popover = Object.assign(PopoverRoot, {
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
});

export { Popover };
export type { PopoverProps, PopoverTriggerProps, PopoverContentProps, PopoverSide, PopoverVariant };
