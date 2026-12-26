'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';
import { focusFirst, lockPageScroll, trapFocus, useIsClient, useLayer } from '../lib/overlay';
import { backdrop, reveal, slideVariants, springs, tap } from '../lib/motion';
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

type SheetSide = 'top' | 'bottom' | 'left' | 'right';
type SheetVariant = 'notebook' | 'plain';
type SheetSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const SIDE_CLASSES: Record<SheetSide, string> = {
  right:
    'inset-y-0 right-0 h-full pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]',
  left: 'inset-y-0 left-0 h-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]',
  top: 'inset-x-0 top-0 w-full pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]',
  bottom:
    'inset-x-0 bottom-0 w-full pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]',
};

const CLOSE_TOP: Record<SheetSide, string> = {
  right: 'top-[calc(1rem+env(safe-area-inset-top))]',
  left: 'top-[calc(1rem+env(safe-area-inset-top))]',
  top: 'top-[calc(1rem+env(safe-area-inset-top))]',
  bottom: 'top-4',
};

const CLOSE_RIGHT: Record<SheetSide, string> = {
  right: 'right-[calc(1rem+env(safe-area-inset-right))]',
  left: 'right-4',
  top: 'right-[calc(1rem+env(safe-area-inset-right))]',
  bottom: 'right-[calc(1rem+env(safe-area-inset-right))]',
};

const NOTEBOOK_PADDING: Record<SheetSide, string> = {
  right: 'pl-9',
  left: 'pr-9',
  top: 'pb-9',
  bottom: 'pt-9',
};

const NOTEBOOK_CLOSE: Record<SheetSide, string> = {
  right: '',
  left: 'right-13',
  top: '',
  bottom: 'top-13',
};

const SPIRAL_SIDE: Record<SheetSide, string> = {
  right: 'inset-y-3.5 -left-2.5',
  left: 'inset-y-3.5 -right-2.5 -scale-x-100',
  top: 'inset-x-3.5 -bottom-2.5 -scale-y-100',
  bottom: 'inset-x-3.5 -top-2.5',
};

const SPIRAL_AXIS = {
  vertical:
    'w-11 bg-[image:linear-gradient(transparent_calc(50%-2px),var(--ring-wire)_calc(50%-2px)_calc(50%+2px),transparent_calc(50%+2px)),radial-gradient(circle_at_34px_50%,var(--ring-hole)_4.5px,transparent_5px)] bg-[length:34px_28px,44px_28px] [background-repeat:no-repeat_round]',
  horizontal:
    'h-11 bg-[image:linear-gradient(90deg,transparent_calc(50%-2px),var(--ring-wire)_calc(50%-2px)_calc(50%+2px),transparent_calc(50%+2px)),radial-gradient(circle_at_50%_34px,var(--ring-hole)_4.5px,transparent_5px)] bg-[length:28px_34px,28px_44px] [background-repeat:round_no-repeat]',
};

const HORIZONTAL_SIZE: Record<SheetSize, string> = {
  sm: 'w-80',
  md: 'w-96',
  lg: 'w-[32rem]',
  xl: 'w-[40rem]',
  full: 'w-full',
};

const VERTICAL_SIZE: Record<SheetSize, string> = {
  sm: 'max-h-[40dvh]',
  md: 'max-h-[60dvh]',
  lg: 'max-h-[80dvh]',
  xl: 'max-h-[92dvh]',
  full: 'h-dvh',
};

const OVERLAY_STYLE = { willChange: 'opacity' } as const;
const PANEL_STYLE = { willChange: 'transform' } as const;

interface SheetContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  hasTitle: boolean;
  setHasTitle: (value: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
}

const SheetContext = React.createContext<SheetContextValue | null>(null);

const useSheetContext = (): SheetContextValue => {
  const context = React.use(SheetContext);
  if (!context) {
    throw new Error('Sheet parts must be used within Sheet');
  }
  return context;
};

interface SheetProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface SheetTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

interface SheetContentProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  side?: SheetSide;
  size?: SheetSize;
  variant?: SheetVariant;
  showClose?: boolean;
  closeLabel?: string;
}

type SheetSectionProps = React.ComponentProps<'div'>;
type SheetTitleProps = React.ComponentProps<'h2'>;
type SheetDescriptionProps = React.ComponentProps<'p'>;
interface SheetCloseProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

const SheetRoot = ({
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: SheetProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const id = React.useId();

  React.useEffect(() => {
    if (!open) return;
    return lockPageScroll();
  }, [open]);

  const value = React.useMemo<SheetContextValue>(
    () => ({ open, setOpen, id, hasTitle, setHasTitle, hasDescription, setHasDescription }),
    [open, setOpen, id, hasTitle, hasDescription],
  );

  return <SheetContext value={value}>{children}</SheetContext>;
};

SheetRoot.displayName = 'Sheet';

const SheetTrigger = ({ asChild = false, children, onClick, ref, ...props }: SheetTriggerProps) => {
  const { open, setOpen, id } = useSheetContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);

  const a11y = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
    'aria-controls': `${id}-content`,
  };

  const handleClick = chain(onClick, () => setOpen(true));

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick }, slot.props),
      ...a11y,
      ref: composedRef,
    });
  }

  return (
    <button
      data-slot="sheet-trigger"
      ref={ref}
      type="button"
      onClick={handleClick}
      {...a11y}
      {...props}
    >
      {children}
    </button>
  );
};

const SheetOverlay = ({ className }: { className?: string }) => {
  const { setOpen } = useSheetContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="sheet-overlay"
      variants={shouldReduceMotion ? reveal : backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={OVERLAY_STYLE}
      className={cn('bg-overlay fixed inset-0 z-500', className)}
      onClick={() => setOpen(false)}
    />
  );
};

const SheetContent = ({
  children,
  className,
  side = 'right',
  size = 'md',
  variant = 'notebook',
  showClose = true,
  closeLabel = 'Close',
  ref,
  ...props
}: SheetContentProps) => {
  const { open, setOpen, id, hasTitle, hasDescription } = useSheetContext();
  const mounted = useIsClient();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const composedRef = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(open, true);
  const restoreRef = React.useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement as HTMLElement;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const content = contentRef.current;
      if (!content) return;

      if (event.key === 'Escape') {
        if (!layer.isTopmost()) return;
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (layer.isTopmostModal() && !layer.isInsideUpperLayer(event.target))
        trapFocus(event, content);
    };

    document.addEventListener('keydown', onKeyDown);

    const frame = requestAnimationFrame(() => {
      if (contentRef.current) focusFirst(contentRef.current);
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      restoreRef.current?.focus();
    };
  }, [open, setOpen, layer]);

  if (!mounted) return null;

  const horizontal = side === 'left' || side === 'right';
  const notebook = variant === 'notebook';

  const sheet = (
    <AnimatePresence>
      {open && (
        <>
          <SheetOverlay />
          <motion.div
            data-slot="sheet-content"
            ref={composedRef}
            id={`${id}-content`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={hasTitle ? `${id}-title` : undefined}
            aria-describedby={hasDescription ? `${id}-description` : undefined}
            tabIndex={-1}
            data-side={side}
            data-size={size}
            data-variant={variant}
            variants={shouldReduceMotion ? reveal : slideVariants[side]}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={PANEL_STYLE}
            className={cn(
              'bg-popover text-popover-foreground fixed z-500 flex max-w-full flex-col shadow-lg outline-none',
              SIDE_CLASSES[side],
              horizontal ? HORIZONTAL_SIZE[size] : VERTICAL_SIZE[size],
              notebook && NOTEBOOK_PADDING[side],
              className,
            )}
            {...props}
          >
            {notebook && (
              <span
                aria-hidden="true"
                data-slot="sheet-spiral"
                className={cn(
                  'pointer-events-none absolute [--ring-hole:color-mix(in_oklab,var(--foreground)_62%,var(--popover))] [--ring-wire:var(--border-interactive)] dark:[--ring-hole:var(--background)]',
                  SPIRAL_AXIS[horizontal ? 'vertical' : 'horizontal'],
                  SPIRAL_SIDE[side],
                )}
              />
            )}
            {showClose && (
              <motion.button
                data-slot="sheet-close"
                type="button"
                aria-label={closeLabel}
                onClick={() => setOpen(false)}
                whileTap={shouldReduceMotion ? undefined : tap}
                transition={springs.snappy}
                className={cn(
                  'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring absolute z-10 inline-flex size-8 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:size-11',
                  CLOSE_TOP[side],
                  CLOSE_RIGHT[side],
                  notebook && NOTEBOOK_CLOSE[side],
                )}
              >
                <XIcon size={16} />
              </motion.button>
            )}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(sheet, document.body);
};

const SheetHeader = ({ className, ref, ...props }: SheetSectionProps) => {
  return (
    <div
      data-slot="sheet-header"
      ref={ref}
      className={cn('flex flex-col gap-1 p-6 pr-14', className)}
      {...props}
    />
  );
};

const SheetBody = ({ className, ref, ...props }: SheetSectionProps) => {
  return (
    <div
      data-slot="sheet-body"
      ref={ref}
      className={cn('flex-1 overflow-y-auto px-6 pb-6', className)}
      {...props}
    />
  );
};

const SheetFooter = ({ className, ref, ...props }: SheetSectionProps) => {
  return (
    <div
      data-slot="sheet-footer"
      ref={ref}
      className={cn(
        'border-border mt-auto flex items-center justify-end gap-2 border-t px-6 py-4',
        className,
      )}
      {...props}
    />
  );
};

const SheetTitle = ({ className, children, ref, ...props }: SheetTitleProps) => {
  const { id, setHasTitle } = useSheetContext();

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      data-slot="sheet-title"
      ref={ref}
      id={`${id}-title`}
      className={cn('text-lg leading-tight font-semibold tracking-tight', className)}
      {...props}
    >
      {children}
    </h2>
  );
};

const SheetDescription = ({ className, ref, ...props }: SheetDescriptionProps) => {
  const { id, setHasDescription } = useSheetContext();

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      data-slot="sheet-description"
      ref={ref}
      id={`${id}-description`}
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
};

const SheetClose = ({ asChild = false, children, onClick, ref, ...props }: SheetCloseProps) => {
  const { setOpen } = useSheetContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);

  const handleClick = chain(onClick, () => setOpen(false));

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick }, slot.props),
      ref: composedRef,
    });
  }

  return (
    <button data-slot="sheet-close" ref={ref} type="button" onClick={handleClick} {...props}>
      {children}
    </button>
  );
};

const Sheet = Object.assign(SheetRoot, {
  Trigger: SheetTrigger,
  Content: SheetContent,
  Header: SheetHeader,
  Body: SheetBody,
  Footer: SheetFooter,
  Title: SheetTitle,
  Description: SheetDescription,
  Close: SheetClose,
});

export { Sheet };
export type {
  SheetCloseProps,
  SheetContentProps,
  SheetDescriptionProps,
  SheetProps,
  SheetSectionProps,
  SheetSide,
  SheetSize,
  SheetTitleProps,
  SheetTriggerProps,
  SheetVariant,
};
