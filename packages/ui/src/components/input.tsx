'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';
import { Label } from './label';

const inputVariants = cva(
  'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground w-full min-w-0 rounded-md bg-field inset-shadow-field transition-[color,box-shadow] outline-none file:inline-flex file:border-0 file:bg-transparent file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-ring focus-visible:ring-2 aria-invalid:ring-2 aria-invalid:ring-destructive aria-invalid:focus-visible:ring-destructive',
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 py-1 text-base md:text-xs file:text-xs file:h-6',
        default: 'h-9 px-3 py-1 text-base md:text-sm file:text-sm file:h-7',
        lg: 'h-10 px-4 py-2 text-base file:text-base file:h-8',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

type InputVariant = 'ink' | 'plain';

const WRITTEN = new Set(['text', 'email', 'url', 'tel', 'search', 'password', 'number']);

let brush: OffscreenCanvasRenderingContext2D | null | undefined;

function measureText(input: HTMLInputElement, style: CSSStyleDeclaration) {
  if (brush === undefined) {
    brush =
      typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(1, 1).getContext('2d');
  }
  if (!brush) return 0;
  const text = input.type === 'password' ? '•'.repeat(input.value.length) : input.value;
  brush.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return brush.measureText(text).width + (parseFloat(style.letterSpacing) || 0) * text.length;
}

function InputInk({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  const id = React.useId();
  const trackRef = React.useRef<HTMLSpanElement>(null);
  const lineRef = React.useRef<HTMLSpanElement>(null);

  const draw = React.useCallback(() => {
    const input = inputRef.current;
    const track = trackRef.current;
    const line = lineRef.current;
    if (!input || !track || !line) return;
    const shown =
      input.ownerDocument.activeElement === input || input.getAttribute('aria-invalid') === 'true';
    if (!shown) return;
    const style = getComputedStyle(input);
    track.style.direction = style.direction;
    track.style.left = style.paddingLeft;
    track.style.right = style.paddingRight;
    line.style.width = `${measureText(input, style)}px`;
    line.style.marginInline =
      style.textAlign === 'center' ? 'auto' : style.textAlign === 'end' ? 'auto 0' : '0';
  }, [inputRef]);

  React.useLayoutEffect(draw);

  React.useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.addEventListener('input', draw);
    input.addEventListener('focus', draw);
    return () => {
      input.removeEventListener('input', draw);
      input.removeEventListener('focus', draw);
    };
  }, [draw, inputRef]);

  return (
    <span
      ref={trackRef}
      aria-hidden="true"
      data-slot="input-ink"
      className="group/ink [input[aria-invalid=true]~&]:text-destructive-text pointer-events-none absolute bottom-1 flex h-[3px] items-end overflow-hidden opacity-0 transition-opacity duration-150 motion-reduce:transition-none [input:focus~&]:opacity-100 [input[aria-invalid=true]~&]:opacity-100"
    >
      <span
        ref={lineRef}
        className="relative h-full max-w-full overflow-hidden transition-[width] duration-150 ease-out motion-reduce:transition-none"
      >
        <span className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-current [input[aria-invalid=true]~*_&]:hidden" />
        <svg
          width="100%"
          height="3"
          className="absolute inset-0 hidden [input[aria-invalid=true]~*_&]:block"
        >
          <defs>
            <pattern id={id} width="6" height="3" patternUnits="userSpaceOnUse">
              <path d="M0 1.5Q1.5 0 3 1.5T6 1.5" fill="none" stroke="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="3" fill={`url(#${id})`} />
        </svg>
      </span>
    </span>
  );
}

type InputSize = VariantProps<typeof inputVariants>['size'];

interface InputProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  label?: string;
  error?: string;
  description?: string;
  size?: InputSize;
  variant?: InputVariant;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const InputWrapper = ({ className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    data-slot="input-wrapper"
    ref={ref}
    className={cn('flex flex-col gap-2', className)}
    {...props}
  />
);

const InputDescription = ({ className, ref, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="input-description"
    ref={ref}
    className={cn('text-muted-foreground text-sm leading-normal', className)}
    {...props}
  />
);

const InputError = ({ className, ref, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="input-error"
    ref={ref}
    aria-live="polite"
    className={cn('text-destructive-text text-sm', !props.children && 'sr-only', className)}
    {...props}
  />
);

const InputRoot = ({
  className,
  type,
  label,
  error,
  description,
  size,
  variant = 'ink',
  leftIcon,
  rightIcon,
  id,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) => {
  const generatedId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const setInput = useComposedRef<HTMLInputElement>(inputRef, ref);
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-input-error`;
  const descriptionId = `${inputId}-input-description`;

  const describedBy =
    [description ? descriptionId : undefined, error ? errorId : undefined, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <InputWrapper>
      {label && (
        <Label htmlFor={inputId} className={cn(error && 'text-destructive-text')}>
          {label}
        </Label>
      )}
      <div data-slot="input-control" className="relative">
        {leftIcon && (
          <span className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 -translate-y-1/2">
            {leftIcon}
          </span>
        )}
        <input
          ref={setInput}
          id={inputId}
          type={type}
          data-slot="input"
          data-variant={variant}
          className={cn(
            inputVariants({ size }),
            error && 'ring-destructive ring-2',
            leftIcon && 'ps-9',
            rightIcon && 'pe-9',
            className,
          )}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...props}
        />
        {variant === 'ink' && WRITTEN.has(type ?? 'text') && <InputInk inputRef={inputRef} />}
        {rightIcon && (
          <span className="text-muted-foreground pointer-events-none absolute end-3 top-1/2 -translate-y-1/2">
            {rightIcon}
          </span>
        )}
      </div>
      {description && <InputDescription id={descriptionId}>{description}</InputDescription>}
      <InputError id={errorId}>{error}</InputError>
    </InputWrapper>
  );
};

InputRoot.displayName = 'Input';

const Input = Object.assign(InputRoot, {
  Wrapper: InputWrapper,
  Label: Label,
  Description: InputDescription,
  Error: InputError,
});

export { Input, inputVariants };
export type { InputProps, InputVariant };
