import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';
import { CardSeam } from '../lib/card-seam';
import { cn } from '../lib/cn';

const cardVariants = cva(
  'group/card rounded-lg transition-colors duration-150 h-full flex flex-col justify-between',
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground shadow-sm',
        outline: 'bg-card text-card-foreground shadow-sm',
        secondary: 'bg-secondary text-card-foreground shadow-xs',
        ghost: 'bg-transparent text-card-foreground border-0',
      },
      shape: {
        ticket: '',
        plain: '',
      },
    },
    compoundVariants: [
      {
        shape: 'ticket',
        variant: ['default', 'outline', 'secondary'],
        className:
          '[--card-edge:color-mix(in_oklab,var(--foreground)_18%,var(--card))] data-seam:[filter:drop-shadow(0_0_0.6px_var(--card-edge))_drop-shadow(0_0_0.6px_var(--card-edge))_drop-shadow(0_2px_3px_rgb(0_0_0/0.08))] data-seam:relative data-seam:isolate data-seam:bg-clip-text data-seam:shadow-none data-seam:before:pointer-events-none data-seam:before:absolute data-seam:before:inset-0 data-seam:before:-z-1 data-seam:before:rounded-[inherit] data-seam:before:bg-inherit data-seam:before:bg-clip-border data-seam:before:[mask:radial-gradient(circle_at_0_var(--card-seam),transparent_7.5px,black_8px)_0_0/51%_100%_no-repeat,radial-gradient(circle_at_100%_var(--card-seam),transparent_7.5px,black_8px)_100%_0/51%_100%_no-repeat]',
      },
    ],
    defaultVariants: {
      variant: 'default',
      shape: 'ticket',
    },
  },
);

const cardHeaderVariants = cva('flex flex-col space-y-1.5', {
  variants: {
    compact: {
      true: 'p-4',
      false: 'px-6 pt-6 pb-4 last:pb-6',
    },
  },
  defaultVariants: {
    compact: false,
  },
});

const cardTitleVariants = cva('text-base font-medium leading-none tracking-tight');
const cardDescriptionVariants = cva('text-sm text-muted-foreground leading-relaxed');

const cardContentVariants = cva('flex-1', {
  variants: {
    compact: {
      true: 'p-4 pt-0 first:pt-4',
      false: 'p-6 pt-0 first:pt-6',
    },
  },
  defaultVariants: {
    compact: false,
  },
});

const cardFooterVariants = cva(
  'flex items-center group-data-[shape=ticket]/card:relative group-data-[shape=ticket]/card:before:absolute group-data-[shape=ticket]/card:before:inset-x-3.5 group-data-[shape=ticket]/card:before:-top-px group-data-[shape=ticket]/card:before:h-0.5 group-data-[shape=ticket]/card:before:bg-[repeating-linear-gradient(90deg,var(--border-interactive)_0_6px,transparent_6px_12px)]',
  {
    variants: {
      align: {
        start: 'justify-start',
        center: 'justify-center',
        end: 'justify-end',
        between: 'justify-between',
      },
      compact: {
        true: 'p-4 pt-0 first:pt-4 group-data-[shape=ticket]/card:pt-4',
        false: 'p-6 pt-0 first:pt-6 group-data-[shape=ticket]/card:py-5',
      },
    },
    defaultVariants: {
      align: 'start',
      compact: false,
    },
  },
);

interface CardProps extends React.ComponentProps<'div'>, VariantProps<typeof cardVariants> {
  as?: React.ElementType;
}

interface CardHeaderProps
  extends React.ComponentProps<'div'>, VariantProps<typeof cardHeaderVariants> {}

interface CardTitleProps extends React.ComponentProps<'h2'> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

type CardDescriptionProps = React.ComponentProps<'p'>;

interface CardContentProps
  extends React.ComponentProps<'div'>, VariantProps<typeof cardContentVariants> {}

interface CardFooterProps
  extends React.ComponentProps<'div'>, VariantProps<typeof cardFooterVariants> {}

const CardRoot = ({
  className,
  variant = 'default',
  shape = 'ticket',
  as: Component = 'div',
  children,
  ref,
  ...props
}: CardProps) => {
  return (
    <Component
      data-slot="card"
      data-shape={variant === 'ghost' ? 'plain' : shape}
      ref={ref}
      className={cn(cardVariants({ variant, shape }), className)}
      {...props}
    >
      {children}
    </Component>
  );
};

CardRoot.displayName = 'Card';

const CardHeader = ({ className, compact, children, ref, ...props }: CardHeaderProps) => {
  return (
    <div
      data-slot="card-header"
      ref={ref}
      className={cn(cardHeaderVariants({ compact }), className)}
      {...props}
    >
      {children}
    </div>
  );
};

const CardTitle = ({
  className,
  as: Component = 'h3',
  children,
  ref,
  ...props
}: CardTitleProps) => {
  return (
    <Component
      data-slot="card-title"
      ref={ref}
      className={cn(cardTitleVariants(), className)}
      {...props}
    >
      {children}
    </Component>
  );
};

const CardDescription = ({ className, children, ref, ...props }: CardDescriptionProps) => {
  return (
    <p
      data-slot="card-description"
      ref={ref}
      className={cn(cardDescriptionVariants(), className)}
      {...props}
    >
      {children}
    </p>
  );
};

const CardContent = ({ className, compact, children, ref, ...props }: CardContentProps) => {
  return (
    <div
      data-slot="card-content"
      ref={ref}
      className={cn(cardContentVariants({ compact }), className)}
      {...props}
    >
      {children}
    </div>
  );
};

const CardFooter = ({ className, align, compact, children, ref, ...props }: CardFooterProps) => {
  return (
    <div
      data-slot="card-footer"
      ref={ref}
      className={cn(cardFooterVariants({ align, compact }), className)}
      {...props}
    >
      {children}
      <CardSeam />
    </div>
  );
};

const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
});

export {
  Card,
  cardContentVariants,
  cardDescriptionVariants,
  cardFooterVariants,
  cardHeaderVariants,
  cardTitleVariants,
  cardVariants,
};

export type {
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardTitleProps,
};
