import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function LoaderIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M20 12a8 8 0 1 1-8-8" />
    </svg>
  );
}

const SPINNER_CSS =
  '@keyframes nachui-spinner-fold{0%,10%{transform:perspective(160px) rotateX(-180deg);opacity:0}25%,75%{transform:perspective(160px) rotateX(0);opacity:1}90%,100%{transform:perspective(160px) rotateY(180deg);opacity:0}}';

const FOLDS = [0, 1, 2, 3];
const FOLD_STAGGER = 0.27;
const FOLD_SECONDS = 2.2;

function Paper() {
  return (
    <>
      <style href="nachui-spinner" precedence="default">
        {SPINNER_CSS}
      </style>
      <span
        aria-hidden="true"
        data-slot="spinner-paper"
        className="relative block size-3/4 rotate-45"
      >
        {FOLDS.map((fold) => (
          <span
            key={fold}
            className="absolute start-0 top-0 block size-1/2 origin-bottom-right rtl:start-1/2"
            style={{ transform: `rotate(${fold * 90}deg)` }}
          >
            <span
              className="block size-full origin-bottom-right animate-[nachui-spinner-fold_2.2s_linear_infinite_both] bg-current motion-reduce:[animation-duration:6s]"
              style={{ animationDelay: `${(fold * FOLD_STAGGER - FOLD_SECONDS).toFixed(2)}s` }}
            />
          </span>
        ))}
      </span>
    </>
  );
}

const spinnerVariants = cva('inline-flex items-center justify-center', {
  variants: {
    shape: {
      paper: '',
      plain: 'animate-spin motion-reduce:[animation-duration:2.5s]',
    },
    size: {
      sm: 'w-4 h-4',
      md: 'w-6 h-6',
      lg: 'w-8 h-8',
      xl: 'w-12 h-12',
    },
    variant: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
      success: 'text-success-text',
      destructive: 'text-destructive-text',
      warning: 'text-warning-text',
      info: 'text-info-text',
    },
  },
  defaultVariants: {
    shape: 'paper',
    size: 'md',
    variant: 'default',
  },
});

export type SpinnerShape = NonNullable<VariantProps<typeof spinnerVariants>['shape']>;

export interface SpinnerProps
  extends React.ComponentProps<'div'>, VariantProps<typeof spinnerVariants> {
  label?: string;
}

function Spinner({
  className,
  size,
  variant,
  shape = 'paper',
  label = 'Loading…',
  ref,
  ...props
}: SpinnerProps) {
  return (
    <div
      data-slot="spinner"
      data-shape={shape}
      ref={ref}
      role="status"
      aria-label={label}
      aria-live="polite"
      className={cn(spinnerVariants({ size, variant, shape }), className)}
      {...props}
    >
      {shape === 'paper' ? <Paper /> : <LoaderIcon className="h-full w-full" />}
      <span className="sr-only">{label}</span>
    </div>
  );
}
export { Spinner, spinnerVariants };
