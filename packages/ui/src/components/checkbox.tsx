'use client';

import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function CheckIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M5 12.5l4.5 4.5 9.5-9.5" />
    </svg>
  );
}

function MinusIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M5 12h14" />
    </svg>
  );
}

function PenMark({ d, className }: { d: string; className: string }) {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(
        'text-foreground pointer-events-none absolute size-6 translate-x-[2.4px] -translate-y-[2.4px] opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] motion-safe:[transition:stroke-dashoffset_280ms_cubic-bezier(0.5,0,0.2,1),opacity_50ms]',
        className,
      )}
    >
      <path d={d} pathLength={1} />
    </svg>
  );
}

export type CheckboxVariant = 'pen' | 'plain';

export interface CheckboxProps extends React.ComponentProps<'input'> {
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  variant?: CheckboxVariant;
}

function Checkbox({
  className,
  onCheckedChange,
  onChange,
  indeterminate = false,
  variant = 'pen',
  ref,
  ...props
}: CheckboxProps) {
  const innerRef = React.useRef<HTMLInputElement>(null);

  const mergedRef = useComposedRef<HTMLInputElement>(innerRef, ref);

  React.useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <div
      role="presentation"
      className={cn(
        "relative flex shrink-0 items-center justify-center before:absolute before:-inset-2 before:content-['']",
        className,
      )}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.currentTarget.closest('label')) return;
        innerRef.current?.click();
      }}
    >
      <input
        data-slot="checkbox"
        type="checkbox"
        ref={mergedRef}
        data-variant={variant}
        className={cn(
          'peer focus-visible:ring-ring border-border-interactive bg-field ring-offset-background inset-shadow-field relative size-4 shrink-0 cursor-pointer appearance-none rounded-[calc(var(--radius)*0.33)] border transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          variant === 'plain'
            ? 'checked:border-primary indeterminate:border-primary checked:bg-primary checked:text-primary-foreground text-primary-foreground indeterminate:bg-primary checked:inset-shadow-xs indeterminate:inset-shadow-xs'
            : 'checked:border-foreground indeterminate:border-foreground',
        )}
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
      {variant === 'plain' ? (
        <>
          <MinusIcon
            aria-hidden="true"
            className="text-primary-foreground pointer-events-none absolute size-3 opacity-0 peer-indeterminate:opacity-100"
            size={12}
          />
          <CheckIcon
            aria-hidden="true"
            className="text-primary-foreground pointer-events-none absolute size-3 opacity-0 transition-opacity peer-checked:opacity-100 peer-indeterminate:opacity-0"
            size={12}
          />
        </>
      ) : (
        <>
          <PenMark
            d="M6.5 17.5C8.5 19 10 21 11 23.5C14 15 19 8 27 3.5"
            className="peer-checked:not-peer-indeterminate:opacity-100 peer-checked:not-peer-indeterminate:[stroke-dashoffset:0] peer-checked:peer-disabled:opacity-50"
          />
          <PenMark
            d="M5.5 19.5C8 15.5 10 15.5 12 18.5S16.5 21 19.5 16"
            className="peer-indeterminate:opacity-100 peer-indeterminate:[stroke-dashoffset:0] peer-indeterminate:peer-disabled:opacity-50"
          />
        </>
      )}
    </div>
  );
}
export { Checkbox };
