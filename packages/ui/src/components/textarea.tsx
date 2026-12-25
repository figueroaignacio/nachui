'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useComposedRef } from '../lib/slot';
import { useIsomorphicLayoutEffect } from '../lib/use-isomorphic-layout-effect';
import { Label } from './label';

const textareaVariants = cva(
  'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground focus-visible:ring-ring aria-invalid:ring-2 aria-invalid:ring-destructive aria-invalid:focus-visible:ring-destructive flex w-full min-w-0 rounded-md bg-field inset-shadow-field transition-[color,box-shadow] outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'min-h-14 px-2.5 py-1.5 text-base md:text-xs',
        default: 'min-h-16 px-3 py-2 text-base md:text-sm',
        lg: 'min-h-20 px-4 py-2.5 text-base',
      },
      resize: {
        none: 'resize-none',
        vertical: 'resize-y',
        both: 'resize',
      },
    },
    defaultVariants: {
      size: 'default',
      resize: 'vertical',
    },
  },
);

type TextareaSize = VariantProps<typeof textareaVariants>['size'];
type TextareaResize = VariantProps<typeof textareaVariants>['resize'];

interface TextareaProps extends Omit<React.ComponentProps<'textarea'>, 'size'> {
  label?: string;
  error?: string;
  description?: string;
  size?: TextareaSize;
  resize?: TextareaResize;
  autoResize?: boolean;
  maxRows?: number;
  showCount?: boolean;
}

const TextareaWrapper = ({ className, ref, ...props }: React.ComponentProps<'div'>) => (
  <div
    data-slot="textarea-wrapper"
    ref={ref}
    className={cn('flex flex-col gap-2', className)}
    {...props}
  />
);

const TextareaDescription = ({ className, ref, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="textarea-description"
    ref={ref}
    className={cn('text-muted-foreground text-sm leading-normal', className)}
    {...props}
  />
);

const TextareaError = ({ className, ref, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="textarea-error"
    ref={ref}
    aria-live="polite"
    className={cn('text-destructive-text text-sm', !props.children && 'sr-only', className)}
    {...props}
  />
);

const TextareaCount = ({ className, ref, ...props }: React.ComponentProps<'span'>) => (
  <span
    data-slot="textarea-count"
    ref={ref}
    className={cn('text-muted-foreground ms-auto text-xs tabular-nums', className)}
    {...props}
  />
);

function valueLength(value: unknown): number {
  if (typeof value === 'string') return value.length;
  if (typeof value === 'number') return String(value).length;
  return 0;
}

const TextareaRoot = ({
  className,
  label,
  error,
  description,
  size,
  resize,
  autoResize = false,
  maxRows,
  showCount = false,
  maxLength,
  id,
  ref,
  rows,
  value,
  defaultValue,
  onChange,
  'aria-describedby': ariaDescribedBy,
  ...props
}: TextareaProps) => {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const descriptionId = `${textareaId}-description`;
  const countId = `${textareaId}-count`;

  const innerRef = React.useRef<HTMLTextAreaElement>(null);
  const [uncontrolledLength, setUncontrolledLength] = React.useState(() =>
    valueLength(defaultValue),
  );
  const length = value !== undefined ? valueLength(value) : uncontrolledLength;

  const mergedRef = useComposedRef<HTMLTextAreaElement>(innerRef, ref);

  const fitToContent = React.useCallback(() => {
    const node = innerRef.current;
    if (!node || !autoResize) return;

    const styles = window.getComputedStyle(node);
    const lineHeight = Number.parseFloat(styles.lineHeight) || 20;
    const padding =
      (Number.parseFloat(styles.paddingTop) || 0) + (Number.parseFloat(styles.paddingBottom) || 0);
    const border =
      (Number.parseFloat(styles.borderTopWidth) || 0) +
      (Number.parseFloat(styles.borderBottomWidth) || 0);
    const limit = maxRows ? maxRows * lineHeight + padding + border : Number.POSITIVE_INFINITY;

    node.style.height = 'auto';
    const next = node.scrollHeight + border;
    node.style.height = `${Math.min(next, limit)}px`;
    node.style.overflowY = next > limit ? 'auto' : 'hidden';
  }, [autoResize, maxRows]);

  useIsomorphicLayoutEffect(() => {
    fitToContent();
  }, [fitToContent, value]);

  React.useEffect(() => {
    const node = innerRef.current;
    if (!node || !autoResize || typeof ResizeObserver === 'undefined') return;
    let lastWidth = node.getBoundingClientRect().width;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? lastWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      fitToContent();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoResize, fitToContent]);

  const describedBy =
    [
      description ? descriptionId : undefined,
      error ? errorId : undefined,
      showCount ? countId : undefined,
      ariaDescribedBy,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <TextareaWrapper>
      {label && (
        <Label htmlFor={textareaId} className={cn(error && 'text-destructive-text')}>
          {label}
        </Label>
      )}
      <textarea
        ref={mergedRef}
        id={textareaId}
        data-slot="textarea"
        rows={rows ?? (autoResize ? 1 : undefined)}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        className={cn(
          textareaVariants({ size, resize: autoResize ? 'none' : resize }),
          error && 'ring-destructive ring-2',
          className,
        )}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        onChange={(event) => {
          onChange?.(event);
          if (value === undefined) setUncontrolledLength(event.target.value.length);
          fitToContent();
        }}
        {...props}
      />
      {description && <TextareaDescription id={descriptionId}>{description}</TextareaDescription>}
      <div className={cn('flex items-start gap-3', !error && !showCount && 'sr-only')}>
        <TextareaError id={errorId}>{error}</TextareaError>
        {showCount && (
          <TextareaCount id={countId}>
            {maxLength ? `${length} / ${maxLength}` : length}
          </TextareaCount>
        )}
      </div>
    </TextareaWrapper>
  );
};

TextareaRoot.displayName = 'Textarea';

const Textarea = Object.assign(TextareaRoot, {
  Wrapper: TextareaWrapper,
  Label: Label,
  Description: TextareaDescription,
  Error: TextareaError,
  Count: TextareaCount,
});

export { Textarea, textareaVariants };
export type { TextareaProps };
