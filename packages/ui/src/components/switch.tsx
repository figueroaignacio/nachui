'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

export type SwitchVariant = 'bolt' | 'plain';

export interface SwitchProps extends React.ComponentProps<'input'> {
  onCheckedChange?: (checked: boolean) => void;
  variant?: SwitchVariant;
}

const LOCK_PART =
  'pointer-events-none absolute inset-y-0 bg-[color-mix(in_oklab,var(--foreground)_17%,var(--background))] shadow-[inset_0_1px_2px_rgb(40_34_20/0.16)] transition-colors peer-checked:bg-primary dark:bg-[color-mix(in_oklab,var(--foreground)_24%,var(--card))] dark:peer-checked:bg-primary dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)] motion-reduce:transition-none';

function Switch({
  className,
  onCheckedChange,
  onChange,
  variant = 'bolt',
  ref,
  ...props
}: SwitchProps) {
  return (
    <label
      data-variant={variant}
      className={cn(
        'has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-background relative inline-flex h-5 shrink-0 cursor-pointer items-center has-disabled:cursor-not-allowed has-disabled:opacity-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:outline-none',
        'before:absolute before:-inset-x-1 before:-inset-y-1 before:rounded-full pointer-coarse:before:-inset-x-1.5 pointer-coarse:before:-inset-y-3',
        variant === 'bolt'
          ? 'w-10 rounded-[7px]'
          : 'w-9 rounded-full border border-transparent transition-colors',
        className,
      )}
    >
      <input
        data-slot="switch"
        type="checkbox"
        role="switch"
        ref={ref}
        className="peer sr-only"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
      {variant === 'bolt' ? (
        <>
          <span
            aria-hidden="true"
            data-slot="switch-lock"
            className={cn(LOCK_PART, 'start-0 w-[26px] rounded-s-[7px] rounded-e-[3px]')}
          />
          <span
            aria-hidden="true"
            data-slot="switch-keeper"
            className={cn(LOCK_PART, 'end-0 w-[11px] rounded-s-[3px] rounded-e-[7px]')}
          />
          <span
            aria-hidden="true"
            data-slot="switch-thumb"
            className="bg-card peer-checked:ring-primary ring-border-interactive ease-snappy pointer-events-none absolute start-[3px] top-[5px] z-10 block h-2.5 w-[19px] rounded-[3px] shadow-xs ring-1 transition-[translate] duration-300 peer-checked:translate-x-[15px] motion-reduce:transition-none rtl:peer-checked:-translate-x-[15px]"
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="bg-well peer-checked:bg-primary pointer-events-none absolute -inset-px rounded-full inset-shadow-sm transition-colors"
          />
          <span
            aria-hidden="true"
            data-slot="switch-thumb"
            className="bg-foreground/60 peer-checked:bg-primary-foreground pointer-events-none z-10 block h-3.5 w-3.5 translate-x-0.5 rounded-full ring-0 inset-shadow-xs transition-transform peer-checked:translate-x-4.5 motion-reduce:transition-none rtl:-translate-x-0.5 rtl:peer-checked:-translate-x-4.5"
          />
        </>
      )}
    </label>
  );
}
export { Switch };
