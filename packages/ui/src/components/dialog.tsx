'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cloneElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';
import { focusFirst, lockPageScroll, trapFocus, useIsClient, useLayer } from '../lib/overlay';
import { backdrop, reveal, surface } from '../lib/motion';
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

const OVERLAY_STYLE = { willChange: 'opacity' } as const;
const DIALOG_STYLE = { willChange: 'opacity, transform, filter' } as const;

type DialogContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  id: string;
  hasTitle: boolean;
  setHasTitle: (value: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
};

const DialogContext = React.createContext<DialogContextValue | null>(null);

const useDialogContext = () => {
  const context = React.use(DialogContext);
  if (!context) {
    throw new Error('Dialog parts must be used within Dialog');
  }
  return context;
};

interface DialogProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DialogRoot = ({
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: DialogProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const id = React.useId();

  const value = React.useMemo<DialogContextValue>(
    () => ({ open, setOpen, id, hasTitle, setHasTitle, hasDescription, setHasDescription }),
    [open, setOpen, id, hasTitle, hasDescription],
  );

  return <DialogContext value={value}>{children}</DialogContext>;
};

interface DialogTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

const DialogTrigger = ({ asChild, onClick, children, ref, ...props }: DialogTriggerProps) => {
  const { open, setOpen } = useDialogContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);

  const handleClick = chain(onClick, () => setOpen(true));

  if (slot) {
    return cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick }, slot.props),
      'aria-haspopup': 'dialog',
      'aria-expanded': open,
      ref: composedRef,
    });
  }

  return (
    <button
      data-slot="dialog-trigger"
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={handleClick}
      ref={ref}
      {...props}
    >
      {children}
    </button>
  );
};

interface DialogPortalProps {
  children: React.ReactNode;
}

const DialogPortal = ({ children }: DialogPortalProps) => {
  const mounted = useIsClient();

  if (!mounted) return null;

  return createPortal(children, document.body);
};

interface DialogCloseProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

const DialogClose = ({ asChild, onClick, children, ref, ...props }: DialogCloseProps) => {
  const { setOpen } = useDialogContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);

  const handleClick = chain(onClick, () => setOpen(false));

  if (slot) {
    return cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick }, slot.props),
      ref: composedRef,
    });
  }

  return (
    <button data-slot="dialog-close" type="button" onClick={handleClick} ref={ref} {...props}>
      {children}
    </button>
  );
};

type DialogOverlayProps = HTMLMotionProps<'div'> & {
  className?: string;
};

const DialogOverlay = ({ className, ref, ...props }: DialogOverlayProps) => {
  const { setOpen } = useDialogContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="dialog-overlay"
      ref={ref}
      variants={shouldReduceMotion ? reveal : backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={OVERLAY_STYLE}
      className={cn('bg-overlay fixed inset-0 z-500', className)}
      onClick={() => setOpen(false)}
      {...props}
    />
  );
};

interface DialogContentProps extends HTMLMotionProps<'div'> {
  children?: React.ReactNode;
  showClose?: boolean;
  closeLabel?: string;
}

const DialogContent = ({
  className,
  children,
  showClose = true,
  closeLabel = 'Close',
  ref,
  ...props
}: DialogContentProps) => {
  const { id, open, setOpen, hasTitle, hasDescription } = useDialogContext();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const composedRef = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(open, true);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const content = contentRef.current;
      if (!content) return;

      if (e.key === 'Escape') {
        if (!layer.isTopmost()) return;
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (layer.isTopmostModal() && !layer.isInsideUpperLayer(e.target)) trapFocus(e, content);
    };

    document.addEventListener('keydown', handleKeyDown);

    const frame = requestAnimationFrame(() => {
      if (contentRef.current) focusFirst(contentRef.current);
    });

    const releasePageScroll = lockPageScroll();

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      releasePageScroll();
      triggerRef.current?.focus();
    };
  }, [open, setOpen, layer]);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <DialogPortal>
          <DialogOverlay />
          <motion.div
            data-slot="dialog-content"
            ref={composedRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={hasTitle ? `${id}-title` : undefined}
            aria-describedby={hasDescription ? `${id}-description` : undefined}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            variants={shouldReduceMotion ? reveal : surface}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={DIALOG_STYLE}
            className={cn(
              'bg-popover text-popover-foreground fixed top-[50%] left-[50%] z-500 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl translate-x-[-50%] translate-y-[-50%] gap-4 overflow-y-auto rounded-lg p-6 shadow-lg outline-none',
              className,
            )}
            {...props}
          >
            {children}
            {showClose && (
              <DialogClose className="text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring absolute end-3 top-3 inline-flex size-8 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none pointer-coarse:size-11">
                <XIcon className="h-4 w-4" size={16} />
                <span className="sr-only">{closeLabel}</span>
              </DialogClose>
            )}
          </motion.div>
        </DialogPortal>
      )}
    </AnimatePresence>
  );
};

type DialogHeaderProps = React.ComponentProps<'div'>;

const DialogHeader = ({ className, ...props }: DialogHeaderProps) => {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col space-y-1.5 text-center sm:text-start', className)}
      {...props}
    />
  );
};

type DialogFooterProps = React.ComponentProps<'div'>;

const DialogFooter = ({ className, ...props }: DialogFooterProps) => {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
      {...props}
    />
  );
};

type DialogTitleProps = React.ComponentProps<'h2'>;

const DialogTitle = ({ className, children, ref, ...props }: DialogTitleProps) => {
  const { id, setHasTitle } = useDialogContext();

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      data-slot="dialog-title"
      id={`${id}-title`}
      ref={ref}
      className={cn('text-lg leading-none font-semibold tracking-tight', className)}
      {...props}
    >
      {children}
    </h2>
  );
};

type DialogDescriptionProps = React.ComponentProps<'p'>;

const DialogDescription = ({ className, ref, ...props }: DialogDescriptionProps) => {
  const { id, setHasDescription } = useDialogContext();

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      data-slot="dialog-description"
      id={`${id}-description`}
      ref={ref}
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
};
DialogRoot.displayName = 'Dialog';

const Dialog = Object.assign(DialogRoot, {
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Overlay: DialogOverlay,
  Close: DialogClose,
  Content: DialogContent,
  Header: DialogHeader,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
});

export { Dialog };
export type {
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogOverlayProps,
  DialogPortalProps,
  DialogProps,
  DialogTitleProps,
  DialogTriggerProps,
};
