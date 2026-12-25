import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../lib/cn';

const emptyVariants = cva(
  'flex w-full flex-col items-center justify-center gap-4 rounded-lg px-6 py-10 text-center',
  {
    variants: {
      variant: {
        default: '',
        outline: 'border-border border border-dashed',
        card: 'bg-card shadow-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const emptyMediaVariants = cva('mb-1 flex items-center justify-center', {
  variants: {
    variant: {
      default: '',
      icon: 'bg-muted text-muted-foreground shadow-xs size-12 rounded-lg [&_svg]:size-6',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

type EmptyProps = React.ComponentProps<'div'> & VariantProps<typeof emptyVariants>;

type EmptyHeaderProps = React.ComponentProps<'div'>;

interface EmptyMediaProps
  extends React.ComponentProps<'div'>, VariantProps<typeof emptyMediaVariants> {}

interface EmptyTitleProps extends React.ComponentProps<'h2'> {
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

type EmptyDescriptionProps = React.ComponentProps<'p'>;
type EmptyContentProps = React.ComponentProps<'div'>;

const EmptyRoot = ({ className, variant, ref, ...props }: EmptyProps) => {
  return (
    <div
      data-slot="empty"
      ref={ref}
      className={cn(emptyVariants({ variant }), className)}
      {...props}
    />
  );
};

EmptyRoot.displayName = 'Empty';

const EmptyHeader = ({ className, ref, ...props }: EmptyHeaderProps) => {
  return (
    <div
      data-slot="empty-header"
      ref={ref}
      className={cn('flex max-w-sm flex-col items-center gap-2', className)}
      {...props}
    />
  );
};

const EmptyMedia = ({ className, variant, ref, ...props }: EmptyMediaProps) => {
  return (
    <div
      data-slot="empty-media"
      ref={ref}
      aria-hidden="true"
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  );
};

const EmptyTitle = ({ className, as: Component = 'h3', ref, ...props }: EmptyTitleProps) => {
  return (
    <Component
      data-slot="empty-title"
      ref={ref}
      className={cn('text-base font-medium tracking-tight', className)}
      {...props}
    />
  );
};

const EmptyDescription = ({ className, ref, ...props }: EmptyDescriptionProps) => {
  return (
    <p
      data-slot="empty-description"
      ref={ref}
      className={cn(
        'text-muted-foreground text-sm leading-relaxed',
        '[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4',
        className,
      )}
      {...props}
    />
  );
};

const EmptyContent = ({ className, ref, ...props }: EmptyContentProps) => {
  return (
    <div
      data-slot="empty-content"
      ref={ref}
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
      {...props}
    />
  );
};

const Empty = Object.assign(EmptyRoot, {
  Header: EmptyHeader,
  Media: EmptyMedia,
  Title: EmptyTitle,
  Description: EmptyDescription,
  Content: EmptyContent,
});

export { Empty, emptyMediaVariants, emptyVariants };
export type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyTitleProps,
};
