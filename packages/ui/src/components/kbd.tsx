import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const kbdVariants = cva(
  'inline-flex items-center justify-center font-mono font-medium text-muted-foreground transition-colors gap-1',
  {
    variants: {
      size: {
        sm: 'h-5 px-1.5 text-[11px] min-w-[20px] rounded-sm',
        default: 'h-6 px-2 text-[11px] min-w-[24px] rounded-sm',
        lg: 'h-8 px-2.5 text-[13px] min-w-[32px] rounded-sm',
      },
      variant: {
        default: 'bg-secondary text-muted-foreground shadow-xs',
        outline: 'bg-card text-foreground shadow-sm',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  },
);

export interface KbdProps extends React.ComponentProps<'kbd'>, VariantProps<typeof kbdVariants> {
  abbrTitle?: string;
}

const Kbd = ({ className, size, variant, abbrTitle, ref, ...props }: KbdProps) => {
  return (
    <kbd
      data-slot="kbd"
      ref={ref}
      title={abbrTitle}
      className={cn(kbdVariants({ size, variant }), className)}
      {...props}
    />
  );
};

const kbdGroupVariants = cva('inline-flex items-center gap-1');

export type KbdGroupProps = React.ComponentProps<'span'> & {};

const KbdGroup = ({ className, ref, ...props }: KbdGroupProps) => {
  return (
    <span
      data-slot="kbd-group"
      ref={ref}
      className={cn(kbdGroupVariants(), className)}
      {...props}
    />
  );
};
export { Kbd, KbdGroup, kbdVariants };
