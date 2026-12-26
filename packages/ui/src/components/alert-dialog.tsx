'use client';

import { cva } from 'class-variance-authority';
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
import { isThenable } from '../lib/async';
import { cn } from '../lib/cn';
import { backdrop, reveal, springs, surface } from '../lib/motion';
import { focusFirst, lockPageScroll, trapFocus, useIsClient, useLayer } from '../lib/overlay';
import { chain, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';
import { Button, type ButtonProps } from './button';

const OVERLAY_STYLE = { willChange: 'opacity' } as const;
const CONTENT_STYLE = { willChange: 'opacity, transform, filter' } as const;
const CANCEL_SELECTOR = '[data-slot="alert-dialog-cancel"]';

type AlertDialogVariant = 'split' | 'plain';

const PIECE_GAP = 10;

const piece = (offset: number): Variants => ({
  hidden: { y: offset },
  visible: { y: 0, transition: springs.gentle },
  exit: { y: offset, transition: { duration: 0.16, ease: 'easeIn' } },
});

const messagePiece = piece(-PIECE_GAP);
const answersPiece = piece(PIECE_GAP);

const contentVariants = cva(
  'text-popover-foreground fixed inset-0 z-500 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md outline-none',
  {
    variants: {
      variant: {
        split: '@container/alert flex flex-col gap-1.5',
        plain: 'bg-popover grid gap-5 overflow-y-auto rounded-lg p-6 shadow-lg',
      },
    },
  },
);

const splitFooterClassName = [
  'flex flex-col-reverse gap-1.5 @sm/alert:flex-row',
  '*:h-auto *:min-h-16 *:flex-1 *:rounded-sm *:px-5 *:py-4 *:whitespace-normal *:shadow-sm',
  '*:data-[slot=alert-dialog-cancel]:bg-popover *:data-[slot=alert-dialog-cancel]:shadow-lg',
  '@max-sm/alert:first:*:rounded-b-xl',
  '@sm/alert:first:*:rounded-es-xl @sm/alert:last:*:rounded-ee-xl',
  '*:disabled:opacity-100 *:aria-disabled:opacity-100',
  '*:data-[slot=alert-dialog-cancel]:disabled:text-muted-foreground',
  '*:data-[slot=alert-dialog-action]:not-data-pending:disabled:bg-secondary *:data-[slot=alert-dialog-action]:not-data-pending:disabled:text-muted-foreground',
];

const AnswersContext = React.createContext(false);

type AlertDialogContextValue = {
  variant: AlertDialogVariant;
  open: boolean;
  setOpen: (open: boolean) => void;
  requestClose: () => void;
  pending: boolean;
  runAction: (promise: PromiseLike<unknown>) => void;
  id: string;
  hasTitle: boolean;
  setHasTitle: (value: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
};

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(null);

const useAlertDialogContext = () => {
  const context = React.use(AlertDialogContext);
  if (!context) {
    throw new Error('AlertDialog parts must be used within AlertDialog');
  }
  return context;
};

interface AlertDialogProps {
  children: React.ReactNode;
  variant?: AlertDialogVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const AlertDialogRoot = ({
  children,
  variant = 'split',
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: AlertDialogProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [pending, setPending] = React.useState(false);
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const pendingRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const id = React.useId();

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const requestClose = React.useCallback(() => {
    if (pendingRef.current) return;
    setOpen(false);
  }, [setOpen]);

  const runAction = React.useCallback(
    (promise: PromiseLike<unknown>) => {
      pendingRef.current = true;
      setPending(true);
      const settle = (close: boolean) => {
        pendingRef.current = false;
        if (!mountedRef.current) return;
        setPending(false);
        if (close) setOpen(false);
      };
      promise.then(
        () => settle(true),
        () => settle(false),
      );
    },
    [setOpen],
  );

  const value = React.useMemo<AlertDialogContextValue>(
    () => ({
      variant,
      open,
      setOpen,
      requestClose,
      pending,
      runAction,
      id,
      hasTitle,
      setHasTitle,
      hasDescription,
      setHasDescription,
    }),
    [variant, open, setOpen, requestClose, pending, runAction, id, hasTitle, hasDescription],
  );

  return <AlertDialogContext value={value}>{children}</AlertDialogContext>;
};
AlertDialogRoot.displayName = 'AlertDialog';

interface AlertDialogTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

const AlertDialogTrigger = ({
  asChild,
  onClick,
  children,
  ref,
  ...props
}: AlertDialogTriggerProps) => {
  const { open, setOpen } = useAlertDialogContext();
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);
  const state = open ? 'open' : 'closed';

  const handleClick = chain(onClick, () => setOpen(true));

  if (slot) {
    return cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick }, slot.props),
      'aria-haspopup': 'dialog',
      'aria-expanded': open,
      'data-state': state,
      'data-slot': 'alert-dialog-trigger',
      ref: composedRef,
    });
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      data-state={state}
      data-slot="alert-dialog-trigger"
      onClick={handleClick}
      ref={ref}
      {...props}
    >
      {children}
    </button>
  );
};

const AlertDialogPortal = ({ children }: { children: React.ReactNode }) => {
  const mounted = useIsClient();
  if (!mounted) return null;
  return createPortal(children, document.body);
};

const AlertDialogMessage = ({ children }: { children: React.ReactNode }) => {
  const { id } = useAlertDialogContext();
  const ref = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [scrolls, setScrolls] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() =>
      setScrolls(element.scrollHeight > element.clientHeight + 1),
    );
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={ref}
      data-slot="alert-dialog-message"
      variants={shouldReduceMotion ? undefined : messagePiece}
      className="bg-popover focus-visible:ring-ring grid min-h-0 gap-5 overflow-y-auto rounded-t-xl rounded-b-sm p-6 shadow-lg outline-none focus-visible:ring-2"
      {...(scrolls && { tabIndex: 0, role: 'group', 'aria-labelledby': `${id}-title` })}
    >
      {children}
    </motion.div>
  );
};

const splitAnswers = (children: React.ReactNode) => {
  const message: React.ReactNode[] = [];
  const answers: React.ReactNode[] = [];
  for (const child of React.Children.toArray(children)) {
    const isFooter = React.isValidElement(child) && child.type === AlertDialogFooter;
    (isFooter ? answers : message).push(child);
  }
  return { message, answers };
};

interface AlertDialogContentProps extends HTMLMotionProps<'div'> {
  children?: React.ReactNode;
  overlayClassName?: string;
}

const AlertDialogContent = ({
  className,
  overlayClassName,
  children,
  ref,
  ...props
}: AlertDialogContentProps) => {
  const { id, variant, open, requestClose, pending, hasTitle, hasDescription } =
    useAlertDialogContext();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const composedRef = useComposedRef<HTMLDivElement>(contentRef, ref);
  const layer = useLayer(open, true, contentRef);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const pieces = variant === 'split' ? splitAnswers(children) : null;

  React.useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const content = contentRef.current;
      if (!content) return;

      if (event.key === 'Escape') {
        if (!layer.isTopmost()) return;
        event.preventDefault();
        const cancel = content.querySelector<HTMLElement>(CANCEL_SELECTOR);
        if (cancel && !cancel.matches(':disabled, [aria-disabled="true"]')) cancel.click();
        else requestClose();
        return;
      }
      if (layer.isTopmostModal() && !layer.isInsideUpperLayer(event.target)) {
        trapFocus(event, content);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    const frame = requestAnimationFrame(() => {
      const content = contentRef.current;
      if (!content) return;
      if (!document.getElementById(titleId)) {
        console.error('AlertDialog.Content needs an AlertDialog.Title to name the dialog.');
      }
      if (!document.getElementById(descriptionId)) {
        console.error('AlertDialog.Content needs an AlertDialog.Description to explain it.');
      }
      const preferred =
        content.querySelector<HTMLElement>('[data-autofocus], [autofocus]') ??
        content.querySelector<HTMLElement>(`${CANCEL_SELECTOR}:not(:disabled)`);
      if (preferred) preferred.focus();
      else focusFirst(content);
    });

    const releasePageScroll = lockPageScroll();

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      releasePageScroll();
      triggerRef.current?.focus();
    };
  }, [open, requestClose, layer, titleId, descriptionId]);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <AlertDialogPortal>
          <motion.div
            data-slot="alert-dialog-overlay"
            data-state="open"
            variants={shouldReduceMotion ? reveal : backdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={OVERLAY_STYLE}
            className={cn('bg-overlay fixed inset-0 z-500', overlayClassName)}
          />
          <motion.div
            ref={composedRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={hasTitle ? titleId : undefined}
            aria-describedby={hasDescription ? descriptionId : undefined}
            aria-busy={pending || undefined}
            data-slot="alert-dialog-content"
            data-state="open"
            tabIndex={-1}
            variants={shouldReduceMotion ? reveal : surface}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={CONTENT_STYLE}
            className={cn(contentVariants({ variant }), className)}
            {...props}
          >
            {pieces ? (
              <>
                <AlertDialogMessage>{pieces.message}</AlertDialogMessage>
                {pieces.answers.length > 0 && (
                  <motion.div
                    data-slot="alert-dialog-answers"
                    variants={shouldReduceMotion ? undefined : answersPiece}
                    className="shrink-0"
                  >
                    <AnswersContext value>{pieces.answers}</AnswersContext>
                  </motion.div>
                )}
              </>
            ) : (
              children
            )}
          </motion.div>
        </AlertDialogPortal>
      )}
    </AnimatePresence>
  );
};

type AlertDialogHeaderProps = React.ComponentProps<'div'> & {};

const AlertDialogHeader = ({ className, ...props }: AlertDialogHeaderProps) => {
  const { variant } = useAlertDialogContext();
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        'flex flex-col gap-2',
        variant === 'plain' && 'text-center sm:text-start',
        className,
      )}
      {...props}
    />
  );
};

type AlertDialogFooterProps = React.ComponentProps<'div'> & {};

const AlertDialogFooter = ({ className, ...props }: AlertDialogFooterProps) => {
  const isAnswers = React.use(AnswersContext);
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        isAnswers ? splitFooterClassName : 'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
};

type AlertDialogTitleProps = React.ComponentProps<'h2'> & {};

const AlertDialogTitle = ({ className, children, ...props }: AlertDialogTitleProps) => {
  const { id, setHasTitle } = useAlertDialogContext();

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      id={`${id}-title`}
      data-slot="alert-dialog-title"
      className={cn('text-lg leading-tight font-semibold', className)}
      {...props}
    >
      {children}
    </h2>
  );
};

type AlertDialogDescriptionProps = React.ComponentProps<'p'> & {};

const AlertDialogDescription = ({ className, ...props }: AlertDialogDescriptionProps) => {
  const { id, setHasDescription } = useAlertDialogContext();

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      id={`${id}-description`}
      data-slot="alert-dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
};

type AlertDialogCancelProps = ButtonProps & {
  asChild?: boolean;
};

const AlertDialogCancel = ({
  asChild,
  variant = 'outline',
  disabled,
  onClick,
  children,
  ref,
  ...props
}: AlertDialogCancelProps) => {
  const { requestClose, pending } = useAlertDialogContext();
  const isAnswers = React.use(AnswersContext);
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(
    ref as React.Ref<HTMLButtonElement> | undefined,
    slot?.props.ref,
  );
  const isDisabled = disabled || pending;

  const handleClick = chain(onClick, () => requestClose());

  if (slot) {
    return cloneElement(slot, {
      ...mergeSlotProps({ ...props, onClick: handleClick } as Record<string, unknown>, slot.props),
      disabled: isDisabled || undefined,
      'data-slot': 'alert-dialog-cancel',
      ref: composedRef,
    });
  }

  return (
    <Button
      ref={ref}
      variant={variant}
      disabled={isDisabled}
      shape={isAnswers ? 'plain' : undefined}
      data-slot="alert-dialog-cancel"
      onClick={handleClick}
      {...props}
    >
      {children}
    </Button>
  );
};

type AlertDialogActionProps = Omit<ButtonProps, 'onClick'> & {
  asChild?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | PromiseLike<unknown>;
};

const AlertDialogAction = ({
  asChild,
  variant = 'default',
  onClick,
  children,
  ref,
  ...props
}: AlertDialogActionProps) => {
  const { setOpen, pending, runAction } = useAlertDialogContext();
  const isAnswers = React.use(AnswersContext);
  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const composedRef = useComposedRef<HTMLButtonElement>(
    ref as React.Ref<HTMLButtonElement> | undefined,
    slot?.props.ref,
  );

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (pending) {
      event.preventDefault();
      return;
    }
    const childClick = slot?.props.onClick as
      | ((event: React.MouseEvent<HTMLButtonElement>) => unknown)
      | undefined;
    const results = [childClick?.(event), onClick?.(event)];
    if (event.defaultPrevented) return;
    const promise = results.find(isThenable);
    if (promise) runAction(promise);
    else setOpen(false);
  };

  if (slot) {
    return cloneElement(slot, {
      ...mergeSlotProps(props as Record<string, unknown>, slot.props),
      onClick: handleClick,
      'aria-busy': pending || undefined,
      'aria-disabled': pending || undefined,
      'data-pending': pending ? '' : undefined,
      'data-slot': 'alert-dialog-action',
      ref: composedRef,
    });
  }

  return (
    <Button
      ref={ref}
      variant={variant}
      loading={pending}
      data-pending={pending ? '' : undefined}
      shape={isAnswers ? 'plain' : undefined}
      data-slot="alert-dialog-action"
      onClick={handleClick}
      {...props}
    >
      {children}
    </Button>
  );
};

const AlertDialog = Object.assign(AlertDialogRoot, {
  Trigger: AlertDialogTrigger,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Footer: AlertDialogFooter,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Cancel: AlertDialogCancel,
  Action: AlertDialogAction,
});

export { AlertDialog };
export type {
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
  AlertDialogVariant,
};
