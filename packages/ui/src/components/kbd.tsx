import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const CAP =
  "relative isolate rounded-md bg-(--cap-side) text-foreground shadow-[0_0_0_1px_var(--cap-edge),0_1px_2px_rgb(0_0_0/0.12)] transition-[translate,box-shadow] duration-100 [--cap-edge:color-mix(in_oklab,var(--foreground)_26%,var(--secondary))] [--cap-side:color-mix(in_oklab,var(--foreground)_14%,var(--secondary))] [--cap-face:var(--card)] before:absolute before:-z-1 before:rounded-sm before:bg-(--cap-face) before:content-[''] dark:[--cap-edge:color-mix(in_oklab,var(--foreground)_24%,var(--background))] dark:[--cap-face:color-mix(in_oklab,var(--foreground)_19%,var(--card))] dark:[--cap-side:color-mix(in_oklab,var(--foreground)_9%,var(--background))] data-[pressed]:translate-y-px data-[pressed]:shadow-[0_0_0_1px_var(--cap-edge)] [:is(button,a,[role=option],[role=menuitem]):active_&]:translate-y-px [:is(button,a,[role=option],[role=menuitem]):active_&]:shadow-[0_0_0_1px_var(--cap-edge)] motion-reduce:transition-none";

const kbdVariants = cva(
  'inline-flex items-center justify-center font-mono font-medium text-muted-foreground transition-colors gap-1',
  {
    variants: {
      size: {
        sm: 'h-5 px-1.5 text-[11px] min-w-[20px] rounded-sm',
        default: 'h-6 px-2 text-[11px] min-w-[24px] rounded-sm',
        lg: 'h-8 px-2.5 text-[13px] min-w-[32px] rounded-sm',
      },
      shape: {
        cap: '',
        plain: '',
      },
      variant: {
        default: 'bg-secondary text-muted-foreground shadow-xs',
        outline: 'bg-card text-foreground shadow-sm',
      },
    },
    compoundVariants: [
      {
        shape: 'cap',
        className: CAP,
      },
      {
        shape: 'cap',
        size: 'sm',
        className: 'min-w-[22px] pb-[3px] before:inset-x-[3px] before:top-px before:bottom-1',
      },
      {
        shape: 'cap',
        size: 'default',
        className: 'min-w-7 pb-[3px] before:inset-x-1 before:top-0.5 before:bottom-[5px]',
      },
      {
        shape: 'cap',
        size: 'lg',
        className: 'min-w-9 px-3 pb-1 before:inset-x-[5px] before:top-0.5 before:bottom-1.5',
      },
      {
        shape: 'cap',
        variant: 'outline',
        className: '[--cap-side:var(--card)] dark:[--cap-side:var(--card)]',
      },
      {
        shape: 'cap',
        variant: 'outline',
        className:
          'before:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_18%,transparent)]',
      },
    ],
    defaultVariants: {
      size: 'default',
      variant: 'default',
      shape: 'cap',
    },
  },
);

export type KbdShape = 'cap' | 'plain';

export interface KbdProps extends React.ComponentProps<'kbd'>, VariantProps<typeof kbdVariants> {
  abbrTitle?: string;
  pressed?: boolean;
}

const Kbd = ({
  className,
  size,
  variant,
  shape = 'cap',
  abbrTitle,
  pressed,
  ref,
  ...props
}: KbdProps) => {
  return (
    <kbd
      data-slot="kbd"
      data-shape={shape}
      data-pressed={pressed ? '' : undefined}
      ref={ref}
      title={abbrTitle}
      className={cn(kbdVariants({ size, variant, shape }), className)}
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
