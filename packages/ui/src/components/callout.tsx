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

const calloutVariants = cva(
  'group/callout flex w-full items-start gap-3 rounded-md p-3.5 text-sm',
  {
    variants: {
      variant: {
        default: 'bg-surface-muted text-card-foreground shadow-xs',
        info: 'bg-info-surface text-info-text',
        warning: 'bg-warning-surface text-warning-text',
        destructive: 'bg-destructive-surface text-destructive-text',
        danger: 'bg-destructive-surface text-destructive-text',
        success: 'bg-success-surface text-success-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

type CalloutProps = React.ComponentProps<'div'> &
  VariantProps<typeof calloutVariants> & {
    ref?: React.Ref<HTMLDivElement>;
    icon?: React.ReactNode;
  };

type CalloutVariant = NonNullable<CalloutProps['variant']>;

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
  icon,
  children,
  ref,
  ...props
}: CalloutProps) => {
  const resolvedVariant: CalloutVariant = variant ?? 'default';
  const role = 'note';
  const resolvedIcon = icon ?? getDefaultIcon(resolvedVariant);

  return (
    <div
      data-slot="callout"
      ref={ref}
      role={role}
      data-variant={resolvedVariant}
      className={cn(calloutVariants({ variant: resolvedVariant }), className)}
      {...props}
    >
      {resolvedIcon && (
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
      'group-data-[variant=default]/callout:text-muted-foreground [&_p]:leading-relaxed',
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
