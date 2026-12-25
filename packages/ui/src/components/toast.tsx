'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';
import { buzz, GESTURE_EDGE, isFinger, shouldCommit } from '../lib/gesture';
import { springs } from '../lib/motion';
import { useIsClient } from '../lib/overlay';
import { useComposedRef } from '../lib/slot';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function AlertCircleIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function AlertTriangleIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M10.3 5.2a2 2 0 0 1 3.4 0l6.6 11.5a2 2 0 0 1-1.7 3H5.4a2 2 0 0 1-1.7-3Z" />
      <path d="M12 9.5v3" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function CheckCircleIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M8.8 12.3l2.1 2.1 4.3-4.4" />
    </svg>
  );
}

function InfoIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11.5V16" />
      <path d="M12 8h.01" />
    </svg>
  );
}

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

type ToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const POSITION_CLASSES: Record<ToastPosition, string> = {
  'top-left':
    'top-0 left-0 flex-col pt-[max(1rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))]',
  'top-right':
    'top-0 right-0 flex-col items-end pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))]',
  'bottom-left':
    'bottom-0 left-0 flex-col pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]',
  'bottom-right':
    'bottom-0 right-0 flex-col items-end pb-[max(1rem,env(safe-area-inset-bottom))] pr-[max(1rem,env(safe-area-inset-right))]',
} as const;

const TOAST_ENTER = {
  initial: { opacity: 0, y: 20, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
} as const;

const TOAST_EXIT_BY_POSITION: Record<ToastPosition, Record<string, number | string>> = {
  'top-left': { opacity: 0, x: -100, scale: 0.95 },
  'top-right': { opacity: 0, x: 100, scale: 0.95 },
  'bottom-left': { opacity: 0, x: -100, scale: 0.95 },
  'bottom-right': { opacity: 0, x: 100, scale: 0.95 },
} as const;

const TOAST_TRANSITION = springs.smooth;

const TOAST_EXIT_TRANSITION = { duration: 0.2, ease: 'easeIn' } as const;
const REDUCED_MOTION_PROPS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12 },
} as const;

const DEFAULT_DURATION = 5000;
const DEFAULT_ACTION_DURATION = 10000;

const toastVariants = cva(
  'pointer-events-auto relative flex w-full items-center gap-3 overflow-hidden rounded-md p-3.5 bg-popover shadow-md touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
  {
    variants: {
      variant: {
        default: 'text-foreground',
        success: 'text-success-text',
        destructive: 'text-destructive-text',
        error: 'text-destructive-text',
        info: 'text-info-text',
        warning: 'text-warning-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

type ToastVariant = VariantProps<typeof toastVariants>['variant'];

const VARIANT_ICONS: Record<string, React.ComponentType<IconProps> | undefined> = {
  default: undefined,
  success: CheckCircleIcon,
  destructive: AlertCircleIcon,
  error: AlertCircleIcon,
  info: InfoIcon,
  warning: AlertTriangleIcon,
};

interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

type ToastOptions = Omit<ToastData, 'id'>;

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const useToast = () => {
  const context = React.use(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within Toast.Provider');
  }
  return context;
};

function isUrgent(toast: ToastData) {
  return (
    toast.variant === 'destructive' || toast.variant === 'error' || toast.variant === 'warning'
  );
}

interface ToastItemProps {
  toast: ToastData;
  onDismiss: (id: string) => void;
  position: ToastPosition;
  dismissLabel: string;
  regionPaused: boolean;
}

function ToastItem({ toast: t, onDismiss, position, dismissLabel, regionPaused }: ToastItemProps) {
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const dragControls = useDragControls();
  const itemRef = React.useRef<HTMLDivElement>(null);
  const paused = hovered || pressed || dragging || regionPaused;
  const shouldReduceMotion = useReducedMotion();
  const duration = t.duration ?? (t.action ? DEFAULT_ACTION_DURATION : DEFAULT_DURATION);
  const persistent = !Number.isFinite(duration) || duration <= 0;
  const remainingRef = React.useRef(duration);
  const titleId = React.useId();

  React.useEffect(() => {
    remainingRef.current = duration;
  }, [duration]);

  React.useEffect(() => {
    if (persistent || paused) return;

    const startedAt = Date.now();
    const timer = setTimeout(() => {
      onDismiss(t.id);
    }, remainingRef.current);

    return () => {
      clearTimeout(timer);
      const elapsed = Date.now() - startedAt;
      remainingRef.current = Math.max(remainingRef.current - elapsed, 0);
    };
  }, [t.id, persistent, onDismiss, paused]);

  const VariantIcon = VARIANT_ICONS[t.variant ?? 'default'];

  return (
    <motion.div
      data-slot="toast"
      layout
      initial={shouldReduceMotion ? REDUCED_MOTION_PROPS.initial : TOAST_ENTER.initial}
      animate={shouldReduceMotion ? REDUCED_MOTION_PROPS.animate : TOAST_ENTER.animate}
      exit={
        shouldReduceMotion
          ? REDUCED_MOTION_PROPS.exit
          : { ...TOAST_EXIT_BY_POSITION[position], transition: TOAST_EXIT_TRANSITION }
      }
      transition={shouldReduceMotion ? REDUCED_MOTION_PROPS.transition : TOAST_TRANSITION}
      ref={itemRef}
      drag="x"
      dragListener={false}
      dragControls={dragControls}
      dragSnapToOrigin
      onDragStart={() => setDragging(true)}
      onDragEnd={(_, info) => {
        setDragging(false);
        const sign = info.offset.x > 0 ? 1 : -1;
        if (
          shouldCommit({
            offset: info.offset.x * sign,
            velocity: (info.velocity.x * sign) / 1000,
            size: itemRef.current?.offsetWidth ?? 0,
            share: 0.5,
          })
        ) {
          buzz();
          onDismiss(t.id);
        }
      }}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-toast-id={t.id}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setHovered(false);
        else setPressed(false);
      }}
      onPointerDown={(event) => {
        if (!isFinger(event)) return;
        setPressed(true);
        if (event.clientX < GESTURE_EDGE || event.clientX > window.innerWidth - GESTURE_EDGE)
          return;
        dragControls.start(event);
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      className={cn(toastVariants({ variant: t.variant }), 'flex-col')}
    >
      <div className="flex w-full items-center gap-2">
        {VariantIcon && <VariantIcon className="shrink-0" size={18} />}
        <p data-slot="toast-title" id={titleId} className="flex-1 text-sm font-semibold">
          {t.title}
        </p>
        <button
          data-slot="toast-close"
          type="button"
          aria-label={dismissLabel}
          onClick={() => onDismiss(t.id)}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring -my-1 -me-1.5 inline-flex size-7 shrink-0 items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:-my-2.5 pointer-coarse:-me-3 pointer-coarse:size-10"
        >
          <XIcon size={16} aria-hidden="true" />
        </button>
      </div>
      {(t.description || t.action) && (
        <>
          <div data-slot="toast-description" className="text-muted-foreground w-full">
            {t.description && <p className="text-sm">{t.description}</p>}
            {t.action && (
              <button
                data-slot="toast-action"
                type="button"
                onClick={() => {
                  t.action?.onClick();
                  onDismiss(t.id);
                }}
                className="bg-secondary hover:bg-hover-layer focus-visible:ring-ring mt-2 shrink-0 rounded-md px-3 py-1.5 text-xs font-medium shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                {t.action.label}
              </button>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}

function ToastAnnouncer({ toasts, urgent }: { toasts: ToastData[]; urgent: boolean }) {
  return (
    <div className="sr-only" aria-live={urgent ? 'assertive' : 'polite'} aria-atomic="false">
      {toasts
        .filter((t) => isUrgent(t) === urgent)
        .map((t) => (
          <p key={t.id}>
            {t.title}
            {t.description ? ` ${t.description}` : null}
          </p>
        ))}
    </div>
  );
}

const DEFAULT_MAX_TOASTS = 5;
const DEFAULT_HOTKEY = ['F8'];

const MODIFIER_KEYS = {
  altKey: 'Alt',
  ctrlKey: 'Control',
  metaKey: 'Meta',
  shiftKey: 'Shift',
} as const;

function isModifier(key: string): key is keyof typeof MODIFIER_KEYS {
  return key in MODIFIER_KEYS;
}

function matchesHotkey(event: KeyboardEvent, hotkey: readonly string[]) {
  if (hotkey.length === 0) return false;
  return hotkey.every((key) =>
    isModifier(key) ? event[key] : event.code === key || event.key === key,
  );
}

function describeHotkey(hotkey: readonly string[]) {
  return hotkey
    .map((key) => (isModifier(key) ? MODIFIER_KEYS[key] : key.replace(/^(Key|Digit)/, '')))
    .join('+');
}

interface ToastLabels {
  region: string;
  dismiss: string;
}

const DEFAULT_LABELS: ToastLabels = {
  region: 'Notifications',
  dismiss: 'Dismiss notification',
};

interface ToastProviderProps {
  children: React.ReactNode;
  maxToasts?: number;
  position?: ToastPosition;
  labels?: Partial<ToastLabels>;
  hotkey?: string[];
  ref?: React.Ref<HTMLDivElement>;
}

function ToastProvider({
  children,
  maxToasts = DEFAULT_MAX_TOASTS,
  position = 'bottom-right',
  labels: labelOverrides,
  hotkey = DEFAULT_HOTKEY,
  ref,
}: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);
  const [regionFocused, setRegionFocused] = React.useState(false);
  const mounted = useIsClient();
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const regionRef = React.useRef<HTMLDivElement | null>(null);
  const toastsRef = React.useRef<ToastData[]>(toasts);
  const returnFocusRef = React.useRef<HTMLElement | null>(null);
  const hotkeyId = hotkey.join('+');

  const findToastElement = React.useCallback((id: string | undefined) => {
    if (id === undefined) return null;
    const items = regionRef.current?.querySelectorAll<HTMLElement>('[data-toast-id]') ?? [];
    return Array.from(items).find((item) => item.dataset.toastId === id) ?? null;
  }, []);

  React.useLayoutEffect(() => {
    toastsRef.current = toasts;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement)) return;
    const host = active.closest<HTMLElement>('[data-toast-id]');
    if (!host || !regionRef.current?.contains(host)) return;
    if (toasts.some((t) => t.id === host.dataset.toastId)) return;
    const newest = findToastElement(toasts[toasts.length - 1]?.id);
    const returnTo = returnFocusRef.current;
    if (newest) newest.focus();
    else if (returnTo?.isConnected) returnTo.focus();
    else active.blur();
  }, [toasts, findToastElement]);

  const dismiss = React.useCallback(
    (id: string) => {
      const current = toastsRef.current;
      const index = current.findIndex((t) => t.id === id);
      const element = findToastElement(id);
      const active = document.activeElement;

      if (index !== -1 && element && active && element.contains(active)) {
        const neighbor = findToastElement(current[index + 1]?.id ?? current[index - 1]?.id);
        const returnTo = returnFocusRef.current;
        if (neighbor) neighbor.focus();
        else if (returnTo?.isConnected) returnTo.focus();
        else if (active instanceof HTMLElement) active.blur();
      }

      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    [findToastElement],
  );

  const toast = React.useCallback(
    (options: ToastOptions): string => {
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const newToast: ToastData = { ...options, id };

      setToasts((prev) => {
        const next = [...prev, newToast];
        if (next.length > maxToasts) {
          return next.slice(-maxToasts);
        }
        return next;
      });

      return id;
    },
    [maxToasts],
  );

  React.useEffect(() => {
    const keys = hotkeyId ? hotkeyId.split('+') : [];
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!matchesHotkey(event, keys)) return;
      const newest = findToastElement(toastsRef.current[toastsRef.current.length - 1]?.id);
      if (!newest) return;
      event.preventDefault();
      const active = document.activeElement;
      if (active instanceof HTMLElement && !regionRef.current?.contains(active)) {
        returnFocusRef.current = active;
      }
      newest.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hotkeyId, findToastElement]);

  const setRegionRef = useComposedRef<HTMLDivElement>(regionRef, ref);

  const contextValue = React.useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext value={contextValue}>
      {children}
      <ToastAnnouncer toasts={toasts} urgent={false} />
      <ToastAnnouncer toasts={toasts} urgent />
      {mounted &&
        createPortal(
          <div
            data-slot="toast-viewport"
            role="region"
            ref={setRegionRef}
            aria-label={labels.region}
            aria-keyshortcuts={hotkey.length > 0 ? describeHotkey(hotkey) : undefined}
            onFocus={(event) => {
              const from = event.relatedTarget;
              if (from instanceof HTMLElement && !event.currentTarget.contains(from)) {
                returnFocusRef.current = from;
              }
              setRegionFocused(true);
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setRegionFocused(false);
              }
            }}
            className={cn(
              'pointer-events-none fixed z-9999 flex max-h-dvh w-full max-w-sm gap-2 p-4',
              POSITION_CLASSES[position],
            )}
          >
            <AnimatePresence mode="popLayout">
              {toasts.map((t) => (
                <ToastItem
                  key={t.id}
                  toast={t}
                  onDismiss={dismiss}
                  position={position}
                  dismissLabel={labels.dismiss}
                  regionPaused={regionFocused}
                />
              ))}
            </AnimatePresence>
          </div>,
          document.body,
        )}
    </ToastContext>
  );
}

const Toast = {
  Provider: ToastProvider,
};

export { Toast, toastVariants, useToast };
export type {
  ToastData,
  ToastLabels,
  ToastOptions,
  ToastPosition,
  ToastProviderProps,
  ToastVariant,
};
