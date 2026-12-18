'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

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

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
}

function Checkbox({
  className,
  onCheckedChange,
  onChange,
  indeterminate = false,
  ref,
  ...props
}: CheckboxProps & { ref?: React.Ref<HTMLInputElement> }) {
  const innerRef = React.useRef<HTMLInputElement>(null);

  const mergedRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
    },
    [ref],
  );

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
        type="checkbox"
        ref={mergedRef}
        className="peer focus-visible:ring-ring border-border-interactive checked:border-primary indeterminate:border-primary checked:bg-primary checked:text-primary-foreground text-primary-foreground bg-field indeterminate:bg-primary ring-offset-background inset-shadow-field relative size-4 shrink-0 cursor-pointer appearance-none rounded-[calc(var(--radius)*0.33)] border transition-colors checked:inset-shadow-xs indeterminate:inset-shadow-xs focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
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
    </div>
  );
}
Checkbox.displayName = 'Checkbox';

export { Checkbox };
