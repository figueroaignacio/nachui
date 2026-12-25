import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';
import { cn } from '../lib/cn';

const cardVariants = cva(
  'rounded-lg transition-colors duration-150 h-full flex flex-col justify-between',
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground shadow-sm',
        outline: 'bg-card text-card-foreground shadow-sm',
        secondary: 'bg-secondary text-card-foreground shadow-xs',
        ghost: 'bg-transparent text-card-foreground border-0',
      },
    },
    defaultVariants: {
      variant: 'default',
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

const cardFooterVariants = cva('flex items-center', {
  variants: {
    align: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
    },
    compact: {
      true: 'p-4 pt-0 first:pt-4',
      false: 'p-6 pt-0 first:pt-6',
    },
  },
  defaultVariants: {
    align: 'start',
    compact: false,
  },
});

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
  as: Component = 'div',
  children,
  ref,
  ...props
}: CardProps) => {
  return (
    <Component
      data-slot="card"
      ref={ref}
      className={cn(cardVariants({ variant }), className)}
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
