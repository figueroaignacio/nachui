'use client';

import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import * as React from 'react';
import { cloneElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';
import { focusFirst, lockPageScroll, trapFocus, useIsClient, useLayer } from '../lib/overlay';
import { backdrop, reveal, springs, surface } from '../lib/motion';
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

type DialogVariant = 'pocket' | 'plain';

const FACE = 'linear-gradient(#000 0 0)';
const corner = (x: string, size: number, y = '100%') =>
  `radial-gradient(circle at ${x} ${y}, #000 ${size - 0.5}px, transparent ${size}px)`;

const POCKET_LAYERS = [
  [FACE, '50% 0', 'calc(100% - 52px) calc(100% - var(--dialog-sunk))'],
  [FACE, '50% 12px', 'calc(100% - 28px) calc(100% - var(--dialog-sunk) - 12px)'],
  [corner('100%', 12), '14px 0', '12px 12px'],
  [corner('0%', 12), 'calc(100% - 14px) 0', '12px 12px'],
  [FACE, '0 calc(100% - var(--dialog-sunk) - 16px)', '100% calc(var(--dialog-pocket) - 16px)'],
  [corner('100%', 16, '0%'), '0 calc(100% - var(--dialog-sunk))', '16px 16px'],
  [corner('0%', 16, '0%'), '100% calc(100% - var(--dialog-sunk))', '16px 16px'],
  [
    FACE,
    '50% calc(100% - var(--dialog-sunk))',
    'calc(100% - 32px) calc(var(--dialog-pocket) + 10px)',
  ],
  [
    FACE,
    '50% calc(100% - var(--dialog-sunk) - 16px)',
    'calc(100% - 20px) calc(var(--dialog-pocket) - 6px)',
  ],
  [corner('100%', 10), '0 calc(100% - var(--dialog-sunk) - var(--dialog-pocket))', '10px 10px'],
  [corner('0%', 10), '100% calc(100% - var(--dialog-sunk) - var(--dialog-pocket))', '10px 10px'],
] as const;

const POCKET_STYLE = {
  '--dialog-sunk': 'calc(var(--dialog-rise, 0) * var(--dialog-sheet, 0px))',
  backgroundImage: 'linear-gradient(var(--popover) 0 0), linear-gradient(var(--dialog-back) 0 0)',
  backgroundPosition: '50% 0, 0 0',
  backgroundSize: 'calc(100% - 28px) 100%, 100% 100%',
  backgroundRepeat: 'no-repeat',
  maskImage: POCKET_LAYERS.map(([image]) => image).join(', '),
  maskPosition: POCKET_LAYERS.map(([, position]) => position).join(', '),
  maskSize: POCKET_LAYERS.map(([, , size]) => size).join(', '),
  maskRepeat: 'no-repeat',
} as React.CSSProperties;

const pocketVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 12, '--dialog-rise': 0.7 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    '--dialog-rise': 0,
    transition: { ...springs.gentle, damping: 30, restDelta: 0.001, opacity: { duration: 0.14 } },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 8,
    '--dialog-rise': 0.9,
    transition: { duration: 0.24, ease: 'easeIn', opacity: { duration: 0.08, delay: 0.18 } },
  },
};

const sinkTransform = (_: unknown, generated: string) =>
  `translateY(var(--dialog-sunk, 0px)) ${generated}`;

type DialogContextValue = {
  variant: DialogVariant;
  hasPocket: boolean;
  setHasPocket: (value: boolean) => void;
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
  variant?: DialogVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DialogRoot = ({
  children,
  variant = 'pocket',
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: DialogProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [hasPocket, setHasPocket] = React.useState(false);
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const id = React.useId();

  const value = React.useMemo<DialogContextValue>(
    () => ({
      variant,
      hasPocket,
      setHasPocket,
      open,
      setOpen,
      id,
      hasTitle,
      setHasTitle,
      hasDescription,
      setHasDescription,
    }),
    [variant, hasPocket, open, setOpen, id, hasTitle, hasDescription],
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
  style,
  ref,
  ...props
}: DialogContentProps) => {
  const { id, variant, hasPocket, open, setOpen, hasTitle, hasDescription } = useDialogContext();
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
            data-variant={variant}
            data-pocket={hasPocket ? '' : undefined}
            variants={shouldReduceMotion ? reveal : variant === 'pocket' ? pocketVariants : surface}
            transformTemplate={variant === 'pocket' ? sinkTransform : undefined}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{ ...DIALOG_STYLE, ...(hasPocket ? POCKET_STYLE : null), ...style }}
            className={cn(
              'bg-popover text-popover-foreground fixed top-[50%] left-[50%] z-500 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl translate-x-[-50%] translate-y-[-50%] gap-4 overflow-y-auto rounded-lg p-6 shadow-lg outline-none',
              hasPocket &&
                'rounded-t-none rounded-b-2xl bg-transparent px-9 pt-7 shadow-none [--dialog-back:color-mix(in_oklab,var(--secondary)_84%,var(--foreground))] sm:px-10',
              className,
            )}
            {...props}
          >
            {children}
            {showClose && (
              <DialogClose
                className={cn(
                  'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring absolute end-3 top-3 inline-flex size-8 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none pointer-coarse:size-11',
                  hasPocket && 'end-6',
                )}
              >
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

const POCKET_VARS = ['--pocket-start', '--pocket-end', '--pocket-bottom', '--pocket-stick'];

function usePocket(footerRef: React.RefObject<HTMLDivElement | null>) {
  const { variant, hasPocket, setHasPocket } = useDialogContext();
  const pocket = variant === 'pocket';

  React.useLayoutEffect(() => {
    if (!pocket) return;
    setHasPocket(true);
    return () => setHasPocket(false);
  }, [pocket, setHasPocket]);

  React.useLayoutEffect(() => {
    const footer = footerRef.current;
    const content = footer?.closest<HTMLElement>('[data-slot="dialog-content"]');
    if (!pocket || !footer || !content) return;

    const measure = () => {
      const pad = { start: 0, end: 0, bottom: 0 };
      let node = footer.parentElement;
      while (node && content.contains(node)) {
        const styles = getComputedStyle(node);
        pad.start += parseFloat(styles.paddingInlineStart) || 0;
        pad.end += parseFloat(styles.paddingInlineEnd) || 0;
        pad.bottom += parseFloat(styles.paddingBottom) || 0;
        node = node.parentElement;
      }
      const own = parseFloat(getComputedStyle(content).paddingBottom) || 0;
      const height = footer.offsetHeight + pad.bottom;
      footer.style.setProperty('--pocket-stick', `${pad.bottom - own}px`);
      footer.style.setProperty('--pocket-start', `${pad.start}px`);
      footer.style.setProperty('--pocket-end', `${pad.end}px`);
      footer.style.setProperty('--pocket-bottom', `${pad.bottom}px`);
      content.style.setProperty('--dialog-pocket', `${height}px`);
      content.style.setProperty(
        '--dialog-sheet',
        `${Math.max(0, content.offsetHeight - height)}px`,
      );
    };

    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(content);
    observer?.observe(footer);
    return () => {
      observer?.disconnect();
      for (const name of POCKET_VARS) footer.style.removeProperty(name);
      content.style.removeProperty('--dialog-pocket');
      content.style.removeProperty('--dialog-sheet');
    };
  }, [pocket, hasPocket, footerRef]);

  return pocket;
}

const DialogFooter = ({ className, ref, ...props }: DialogFooterProps) => {
  const footerRef = React.useRef<HTMLDivElement>(null);
  const setFooter = useComposedRef<HTMLDivElement>(footerRef, ref);
  const pocket = usePocket(footerRef);

  return (
    <div
      data-slot="dialog-footer"
      ref={setFooter}
      className={cn(
        'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
        pocket && [
          'sticky bottom-(--pocket-stick) isolate z-10 mt-2 translate-y-[calc(var(--dialog-sunk,0px)*-1)] gap-2 pt-8 sm:space-x-0',
          '[filter:drop-shadow(0_0_0.6px_var(--pocket-edge))_drop-shadow(0_-1px_2px_rgb(0_0_0/0.1))] [--pocket-edge:color-mix(in_oklab,var(--foreground)_26%,var(--secondary))]',
          "before:bg-secondary before:absolute before:start-[calc(var(--pocket-start,0px)*-1)] before:end-[calc(var(--pocket-end,0px)*-1)] before:top-0 before:bottom-[calc(var(--pocket-bottom,0px)*-1)] before:-z-1 before:rounded-t-lg before:content-[''] before:[mask:radial-gradient(circle_at_50%_-10px,transparent_27px,#000_27.6px)]",
        ],
        className,
      )}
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
  DialogVariant,
};
