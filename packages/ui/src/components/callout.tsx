import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';
import { cn } from '../lib/cn';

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

function LightbulbIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M12 4a6 6 0 0 0-3 11.2V17h6v-1.8A6 6 0 0 0 12 4Z" />
      <path d="M10 20h4" />
    </svg>
  );
}

const calloutVariants = cva('group/callout flex w-full items-start gap-3 text-sm', {
  variants: {
    variant: {
      default: 'bg-surface-muted text-card-foreground shadow-xs',
      info: 'bg-info-surface text-info-text',
      warning: 'bg-warning-surface text-warning-text',
      destructive: 'bg-destructive-surface text-destructive-text',
      danger: 'bg-destructive-surface text-destructive-text',
      success: 'bg-success-surface text-success-text',
    },
    shape: {
      bookmark:
        'relative mt-1.5 min-h-14 rounded-lg bg-card py-3.5 ps-15 pe-4 text-card-foreground shadow-sm',
      plain: 'rounded-md p-3.5',
    },
  },
  defaultVariants: {
    variant: 'default',
    shape: 'bookmark',
  },
});

type CalloutProps = React.ComponentProps<'div'> &
  VariantProps<typeof calloutVariants> & {
    ref?: React.Ref<HTMLDivElement>;
    icon?: React.ReactNode;
  };

type CalloutVariant = NonNullable<CalloutProps['variant']>;

const RIBBON: Record<CalloutVariant, string> = {
  default: 'bg-primary text-primary-foreground',
  info: 'bg-info text-info-foreground',
  warning: 'bg-warning text-warning-foreground',
  destructive: 'bg-destructive text-destructive-foreground',
  danger: 'bg-destructive text-destructive-foreground',
  success: 'bg-success text-success-foreground',
};

const getDefaultIcon = (variant: CalloutVariant) => {
  switch (variant) {
    case 'info':
      return <InfoIcon size={18} />;
    case 'warning':
      return <AlertTriangleIcon size={18} />;
    case 'destructive':
    case 'danger':
      return <AlertCircleIcon size={18} />;
    case 'success':
      return <CheckCircleIcon size={18} />;
    default:
      return null;
  }
};

type DivWithRefProps = React.ComponentProps<'div'> & {
  ref?: React.Ref<HTMLDivElement>;
};

const CalloutRoot = ({
  className,
  variant = 'default',
  shape = 'bookmark',
  icon,
  children,
  ref,
  ...props
}: CalloutProps) => {
  const resolvedVariant: CalloutVariant = variant ?? 'default';
  const role = 'note';
  const bookmark = shape !== 'plain';
  const resolvedIcon =
    icon ?? getDefaultIcon(resolvedVariant) ?? (bookmark ? <LightbulbIcon size={18} /> : null);

  return (
    <div
      data-slot="callout"
      ref={ref}
      role={role}
      data-variant={resolvedVariant}
      data-shape={bookmark ? 'bookmark' : 'plain'}
      className={cn(calloutVariants({ variant: resolvedVariant, shape }), className)}
      {...props}
    >
      {bookmark && (
        <div
          aria-hidden="true"
          data-slot="callout-ribbon"
          className="absolute start-4.5 -top-1.5 select-none"
        >
          <span
            className={cn(
              'absolute start-full top-0 size-1.5 brightness-65 [clip-path:polygon(0_0,100%_100%,0_100%)] rtl:-scale-x-100',
              RIBBON[resolvedVariant],
            )}
          />
          <span
            className={cn(
              'flex h-11.5 w-7 justify-center pt-3 [clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-8px),0_100%)] [&_svg]:size-4',
              RIBBON[resolvedVariant],
            )}
          >
            {resolvedIcon}
          </span>
        </div>
      )}
      {!bookmark && resolvedIcon && (
        <div aria-hidden="true" className="mt-0.5 shrink-0 text-base select-none">
          {resolvedIcon}
        </div>
      )}
      <div className="flex-1 space-y-1">{children}</div>
    </div>
  );
};
CalloutRoot.displayName = 'Callout';

const CalloutTitle = ({ className, ref, ...props }: DivWithRefProps) => (
  <div
    data-slot="callout-title"
    ref={ref}
    className={cn('leading-none font-semibold tracking-tight', className)}
    {...props}
  />
);

const CalloutContent = ({ className, ref, ...props }: DivWithRefProps) => (
  <div
    data-slot="callout-content"
    ref={ref}
    className={cn(
      'group-data-[shape=bookmark]/callout:text-muted-foreground group-data-[variant=default]/callout:text-muted-foreground [&_p]:leading-relaxed',
      className,
    )}
    {...props}
  />
);

const Callout = Object.assign(CalloutRoot, {
  Title: CalloutTitle,
  Content: CalloutContent,
});

export { Callout, calloutVariants };
export type { CalloutProps };
