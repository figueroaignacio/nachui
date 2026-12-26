'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { springs } from '../lib/motion';
import { getFocusable } from '../lib/overlay';
import { useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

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

const bannerVariants = cva('relative flex w-full items-center justify-center gap-3 px-4 text-sm', {
  variants: {
    shape: {
      awning:
        'bg-[repeating-linear-gradient(90deg,transparent_0_24px,color-mix(in_oklab,currentColor_14%,transparent)_24px_48px)] bg-size-[100%_18px] bg-bottom bg-no-repeat pt-2.5 pb-6 [mask:linear-gradient(black_0_0)_0_0/100%_calc(100%-11px)_no-repeat,radial-gradient(circle_12px_at_50%_0,black_11.5px,transparent_12px)_0_100%/24px_12px_repeat-x]',
      plain: 'rounded-md border-b py-2',
    },
    variant: {
      default: 'bg-inverse text-inverse-foreground',
      info: 'bg-info text-info-foreground',
      warning: 'bg-warning text-warning-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
      danger: 'bg-destructive text-destructive-foreground',
      success: 'bg-success text-success-foreground',
    },
  },
  defaultVariants: {
    shape: 'awning',
    variant: 'default',
  },
});

type BannerVariant = NonNullable<VariantProps<typeof bannerVariants>['variant']>;

type BannerShape = NonNullable<VariantProps<typeof bannerVariants>['shape']>;

type BannerRole = 'region' | 'status' | 'alert';

type BannerProps = Omit<HTMLMotionProps<'div'>, 'children' | 'role' | 'ref'> &
  VariantProps<typeof bannerVariants> & {
    ref?: React.Ref<HTMLDivElement>;
    icon?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onClose?: () => void;
    sticky?: boolean;
    dismissible?: boolean;
    dismissLabel?: string;
    role?: BannerRole;
    label?: string;
    className?: string;
    children?: React.ReactNode;
  };

type DivWithRefProps = React.ComponentProps<'div'> & {
  ref?: React.Ref<HTMLDivElement>;
};

const VARIANT_ICONS: Record<BannerVariant, React.ComponentType<IconProps> | undefined> = {
  default: undefined,
  info: InfoIcon,
  warning: AlertTriangleIcon,
  destructive: AlertCircleIcon,
  danger: AlertCircleIcon,
  success: CheckCircleIcon,
};

const BANNER_INITIAL = { opacity: 0, y: -8 } as const;
const BANNER_ANIMATE = { opacity: 1, y: 0 } as const;
const BANNER_TRANSITION = { ...springs.smooth, opacity: { duration: 0.2 } };

const BANNER_EXIT = {
  opacity: 0,
  height: 0,
  paddingTop: 0,
  paddingBottom: 0,
  marginBottom: 0,
  overflow: 'hidden' as const,
} as const;

const BANNER_EXIT_TRANSITION = { duration: 0.2, ease: 'easeIn' } as const;
const BANNER_ROLL_TRANSITION = { duration: 0.28, ease: 'easeInOut' } as const;

function exitFor(shape: BannerShape, reduced: boolean) {
  if (reduced) return { ...BANNER_EXIT, transition: REDUCED_MOTION_PROPS.transition };
  if (shape === 'awning') {
    return { ...BANNER_EXIT, opacity: 1, transition: BANNER_ROLL_TRANSITION };
  }
  return { ...BANNER_EXIT, transition: BANNER_EXIT_TRANSITION };
}

const REDUCED_MOTION_PROPS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12 },
} as const;

const BannerContent = ({ className, ref, ...props }: DivWithRefProps) => (
  <div
    data-slot="banner-content"
    ref={ref}
    className={cn('flex-1 space-y-2', className)}
    {...props}
  />
);

const BannerTitle = ({ className, ref, ...props }: DivWithRefProps) => (
  <div
    data-slot="banner-title"
    ref={ref}
    className={cn('leading-none font-semibold tracking-tight', className)}
    {...props}
  />
);

const BannerDescription = ({ className, ref, ...props }: DivWithRefProps) => (
  <div
    data-slot="banner-description"
    ref={ref}
    className={cn('text-sm [&_p]:leading-relaxed', className)}
    {...props}
  />
);

type BannerActionProps = React.ComponentProps<'a'> & {
  ref?: React.Ref<HTMLAnchorElement>;
};

const BannerAction = ({ className, children, ref, ...props }: BannerActionProps) => (
  <a
    data-slot="banner-action"
    ref={ref}
    className={cn(
      'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none',
      className,
    )}
    {...props}
  >
    {children}
  </a>
);

function findFocusAfter(node: HTMLElement) {
  const candidates = getFocusable(document.body).filter((element) => !node.contains(element));
  const next = candidates.find(
    (element) => node.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  return next ?? candidates.at(-1) ?? null;
}

const BannerRoot = ({
  className,
  shape: shapeProp,
  variant = 'default',
  icon,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  onClose,
  sticky = false,
  dismissible = true,
  dismissLabel = 'Dismiss banner',
  role = 'region',
  label = 'Announcement',
  children,
  ref,
  ...props
}: BannerProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const shouldReduceMotion = useReducedMotion();
  const resolvedVariant: BannerVariant = variant ?? 'default';
  const shape: BannerShape = shapeProp ?? 'awning';
  const VariantIcon = icon === undefined ? VARIANT_ICONS[resolvedVariant] : null;
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const focusTargetRef = React.useRef<HTMLElement | null>(null);
  const ariaLabel =
    props['aria-label'] ?? (role === 'region' && !props['aria-labelledby'] ? label : undefined);

  const setRefs = useComposedRef<HTMLDivElement>(nodeRef, ref);

  const handleClose = React.useCallback(() => {
    const node = nodeRef.current;
    focusTargetRef.current =
      node && node.contains(document.activeElement) ? findFocusAfter(node) : null;
    setOpen(false);
    onClose?.();
  }, [onClose, setOpen]);

  React.useEffect(() => {
    const target = focusTargetRef.current;
    focusTargetRef.current = null;
    if (open || !target?.isConnected) return;
    const active = document.activeElement;
    const focusIsLost =
      !active || active === document.body || (nodeRef.current?.contains(active) ?? false);
    if (focusIsLost) target.focus();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-slot="banner"
          data-shape={shape}
          {...props}
          ref={setRefs}
          role={role}
          aria-label={ariaLabel}
          initial={shouldReduceMotion ? REDUCED_MOTION_PROPS.initial : BANNER_INITIAL}
          animate={shouldReduceMotion ? REDUCED_MOTION_PROPS.animate : BANNER_ANIMATE}
          exit={exitFor(shape, shouldReduceMotion ?? false)}
          transition={shouldReduceMotion ? REDUCED_MOTION_PROPS.transition : BANNER_TRANSITION}
          className={cn(
            bannerVariants({ shape, variant: resolvedVariant }),
            sticky && 'sticky top-0 z-50',
            className,
          )}
        >
          {(icon || VariantIcon) && (
            <div aria-hidden="true" className="shrink-0 select-none">
              {icon ?? (VariantIcon && <VariantIcon size={16} />)}
            </div>
          )}

          <div
            className={cn(
              'flex flex-1 items-center gap-3',
              shape === 'awning' &&
                'flex-wrap gap-y-1 *:data-[slot=banner-action]:-mx-3 *:data-[slot=banner-content]:min-w-[min(100%,14rem)] sm:*:data-[slot=banner-action]:mx-0',
            )}
          >
            {children}
          </div>

          {dismissible && (
            <button
              type="button"
              onClick={handleClose}
              className="focus-visible:ring-ring -m-1.5 shrink-0 cursor-pointer rounded-md p-2.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:outline-none"
              aria-label={dismissLabel}
            >
              <XIcon size={14} aria-hidden="true" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
BannerRoot.displayName = 'Banner';

const Banner = Object.assign(BannerRoot, {
  Content: BannerContent,
  Title: BannerTitle,
  Description: BannerDescription,
  Action: BannerAction,
});

export { Banner, bannerVariants };
export type { BannerProps, BannerShape, BannerVariant };
