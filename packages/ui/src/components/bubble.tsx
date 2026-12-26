import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';
import { BubbleJoints } from '../lib/bubble-joints';
import { assignRef } from '../lib/overlay';
import { mergeSlotProps, type SlotProps } from '../lib/slot';

const bubbleVariants = cva('relative flex w-fit max-w-full flex-col text-sm transition-colors', {
  variants: {
    shape: {
      melt: 'rounded-[17px]',
      plain: 'rounded-md',
    },
    variant: {
      default: 'bg-primary text-primary-foreground',
      secondary: 'bg-secondary text-secondary-foreground',
      muted: 'bg-muted text-foreground',
      tinted: 'bg-primary/10 text-foreground',
      outline: 'text-foreground bg-card',
      ghost: 'text-foreground bg-transparent',
      destructive: 'bg-destructive-surface text-destructive-text',
    },
    align: {
      start: 'self-start',
      end: 'self-end',
    },
  },
  compoundVariants: [
    {
      shape: 'melt',
      variant: ['default', 'secondary', 'muted', 'outline', 'destructive'],
      className:
        "[filter:var(--bubble-outline)] [--bubble-outline:drop-shadow(0_0_0.6px_color-mix(in_oklab,var(--foreground)_34%,transparent))_drop-shadow(0_1px_1px_rgb(0_0_0/0.06))] before:pointer-events-none before:absolute before:-top-[17px] before:-z-1 before:h-[34px] before:w-(--joint-width) before:bg-inherit before:[clip-path:var(--joint,inset(50%))] after:absolute after:bottom-0 after:h-4 after:w-3.5 after:bg-inherit after:[clip-path:path('M6_0C6_7_4_12_0_15C5_17_11_15_14_12V0Z')] in-[[data-slot=bubble-group][data-shape=melt]]:[filter:none] in-[[data-slot=bubble-group][data-shape=melt]]:not-last:after:hidden",
    },
    {
      shape: 'melt',
      align: 'start',
      className: 'before:start-0 after:-start-1.5 rtl:after:-scale-x-100',
    },
    {
      shape: 'melt',
      align: 'end',
      className: 'before:end-0 after:-end-1.5 after:-scale-x-100 rtl:after:scale-x-100',
    },
    { shape: 'plain', variant: 'default', className: 'inset-shadow-xs' },
    { shape: 'plain', variant: ['secondary', 'muted'], className: 'shadow-xs' },
    { shape: 'plain', variant: 'outline', className: 'shadow-sm' },
  ],
  defaultVariants: {
    shape: 'melt',
    variant: 'default',
    align: 'start',
  },
});

const bubbleReactionsVariants = cva(
  'bg-card absolute z-10 flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs leading-none shadow-sm select-none',
  {
    variants: {
      side: {
        top: '-top-3',
        bottom: '-bottom-3',
      },
      align: {
        start: 'start-2',
        end: 'end-2',
      },
    },
    defaultVariants: {
      side: 'bottom',
      align: 'end',
    },
  },
);

const bubbleGroupVariants = cva('flex w-full flex-col', {
  variants: {
    shape: {
      melt: 'relative isolate not-has-data-[variant=ghost]:not-has-data-[variant=tinted]:[filter:drop-shadow(0_0_0.6px_color-mix(in_oklab,var(--foreground)_34%,transparent))_drop-shadow(0_1px_1px_rgb(0_0_0/0.06))]',
      plain: 'gap-1',
    },
    align: {
      start: 'items-start',
      end: 'items-end',
    },
  },
  defaultVariants: {
    shape: 'melt',
    align: 'start',
  },
});

type BubbleProps = React.ComponentProps<'div'> & VariantProps<typeof bubbleVariants>;

interface BubbleContentProps extends React.ComponentProps<'div'> {
  asChild?: boolean;
}

interface BubbleReactionsProps
  extends React.ComponentProps<'div'>, VariantProps<typeof bubbleReactionsVariants> {}

interface BubbleGroupProps
  extends React.ComponentProps<'div'>, VariantProps<typeof bubbleGroupVariants> {}

const BubbleRoot = ({
  className,
  shape = 'melt',
  variant = 'default',
  align = 'start',
  ref,
  ...props
}: BubbleProps) => {
  return (
    <div
      data-slot="bubble"
      data-shape={shape}
      data-variant={variant}
      data-align={align}
      ref={ref}
      className={cn(bubbleVariants({ shape, variant, align }), className)}
      {...props}
    />
  );
};

BubbleRoot.displayName = 'Bubble';

const BubbleContent = ({
  className,
  asChild = false,
  children,
  ref,
  ...props
}: BubbleContentProps) => {
  const contentClassName = cn(
    'px-3.5 py-2 leading-relaxed break-words whitespace-pre-wrap',
    className,
  );

  if (asChild && React.isValidElement(children)) {
    const childProps = children.props as SlotProps & { ref?: React.Ref<HTMLElement> };
    const childRef = childProps.ref;
    return React.cloneElement(children as React.ReactElement<SlotProps>, {
      ...mergeSlotProps({ ...props, className: contentClassName }, childProps),
      ref:
        ref || childRef
          ? (node: HTMLDivElement | null) => {
              assignRef(ref, node);
              assignRef(childRef, node);
            }
          : undefined,
    });
  }

  return (
    <div data-slot="bubble-content" ref={ref} className={contentClassName} {...props}>
      {children}
    </div>
  );
};

const BubbleReactions = ({ className, side, align, ref, ...props }: BubbleReactionsProps) => {
  return (
    <div
      data-slot="bubble-reactions"
      ref={ref}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  );
};

const BubbleGroup = ({
  className,
  shape = 'melt',
  align,
  children,
  ref,
  ...props
}: BubbleGroupProps) => {
  return (
    <div
      data-slot="bubble-group"
      data-shape={shape}
      ref={ref}
      className={cn(bubbleGroupVariants({ shape, align }), className)}
      {...props}
    >
      {shape === 'melt' ? <BubbleJoints /> : null}
      {children}
    </div>
  );
};

const Bubble = Object.assign(BubbleRoot, {
  Content: BubbleContent,
  Reactions: BubbleReactions,
  Group: BubbleGroup,
});

export { Bubble, bubbleGroupVariants, bubbleReactionsVariants, bubbleVariants };
export type { BubbleContentProps, BubbleGroupProps, BubbleProps, BubbleReactionsProps };
