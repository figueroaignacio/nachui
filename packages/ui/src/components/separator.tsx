import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

type SeparatorOrientation = 'horizontal' | 'vertical';
type SeparatorVariant = NonNullable<VariantProps<typeof separatorVariants>['variant']>;
type SeparatorTaper = 'both' | 'start' | 'end';

interface SeparatorProps extends React.ComponentProps<'div'> {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
  label?: string;
  variant?: SeparatorVariant;
}

const separatorVariants = cva('shrink-0', {
  variants: {
    variant: {
      swelled: 'bg-border-interactive',
      plain: 'bg-border',
    },
    orientation: { horizontal: '', vertical: '' },
  },
  compoundVariants: [
    { variant: 'swelled', orientation: 'horizontal', class: 'h-1' },
    { variant: 'swelled', orientation: 'vertical', class: 'w-1' },
    { variant: 'plain', orientation: 'horizontal', class: 'h-px' },
    { variant: 'plain', orientation: 'vertical', class: 'w-px' },
  ],
  defaultVariants: { variant: 'swelled', orientation: 'horizontal' },
});

const TAPER: Record<SeparatorOrientation, Record<SeparatorTaper, string>> = {
  horizontal: {
    both: '[clip-path:polygon(0_50%,50%_0,100%_50%,50%_100%)]',
    start:
      '[clip-path:polygon(0_50%,100%_0,100%_100%)] rtl:[clip-path:polygon(0_0,100%_50%,0_100%)]',
    end: '[clip-path:polygon(0_0,100%_50%,0_100%)] rtl:[clip-path:polygon(0_50%,100%_0,100%_100%)]',
  },
  vertical: {
    both: '[clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]',
    start: '[clip-path:polygon(50%_0,100%_100%,0_100%)]',
    end: '[clip-path:polygon(0_0,100%_0,50%_100%)]',
  },
};

function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  label,
  variant = 'swelled',
  ref,
  ...props
}: SeparatorProps) {
  const semanticProps = decorative
    ? { role: 'none' as const }
    : { role: 'separator' as const, 'aria-orientation': orientation };
  const line = (taper: SeparatorTaper) =>
    cn(
      separatorVariants({ variant, orientation }),
      variant === 'swelled' && TAPER[orientation][taper],
    );

  if (label) {
    return (
      <div
        data-slot="separator"
        data-variant={variant}
        ref={ref}
        aria-label={decorative ? undefined : label}
        className={cn(
          'flex items-center gap-3',
          orientation === 'vertical' && 'flex-col',
          className,
        )}
        {...semanticProps}
        {...props}
      >
        <span className={cn(line('start'), 'flex-1')} />
        <span className="text-muted-foreground shrink-0 text-xs font-medium">{label}</span>
        <span className={cn(line('end'), 'flex-1')} />
      </div>
    );
  }

  return (
    <div
      data-slot="separator"
      data-variant={variant}
      ref={ref}
      className={cn(line('both'), orientation === 'horizontal' ? 'w-full' : 'h-full', className)}
      {...semanticProps}
      {...props}
    />
  );
}

export { Separator, separatorVariants };
export type { SeparatorProps, SeparatorVariant };
