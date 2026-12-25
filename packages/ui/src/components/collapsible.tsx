'use client';

import { cva } from 'class-variance-authority';
import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { collapse, collapseInner, collapseStill, springs, still, tap } from '../lib/motion';
import { chain, mergeSlotProps, type SlotProps, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function ChevronDownIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M7 10l5 5 5-5" />
    </svg>
  );
}

const COLLAPSIBLE_CONTENT_STYLE = { willChange: 'height, opacity' } as const;

const collapsibleVariants = cva('', {
  variants: {
    variant: {
      default: 'rounded-lg',
      secondary: 'bg-secondary rounded-lg shadow-xs',
      bordered: 'bg-secondary rounded-lg shadow-xs',
      card: 'rounded-lg bg-card shadow-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const collapsibleTriggerVariants = cva(
  [
    'flex w-full items-center justify-between',
    'transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ring-offset-background focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'hover:opacity-80',
        secondary: 'p-4 hover:bg-hover',
        bordered: 'p-4 hover:bg-hover',
        card: 'p-4 hover:bg-hover',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const collapsibleContentVariants = cva('overflow-hidden', {
  variants: {
    variant: {
      default: '',
      secondary: 'px-4 pb-4',
      bordered: 'px-4 pb-4',
      card: 'px-4 pb-4',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

interface CollapsibleContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  disabled?: boolean;
  variant?: 'default' | 'secondary' | 'card' | 'bordered';
  id: string;
}

interface CollapsibleProps extends React.ComponentProps<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  variant?: 'default' | 'secondary' | 'card' | 'bordered';
}

interface CollapsibleTriggerProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  showChevron?: boolean;
  chevronIcon?: React.ReactNode;
  chevronPosition?: 'left' | 'right';
  asChild?: boolean;
  children?: React.ReactNode;
}

interface CollapsibleContentProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  forceMount?: boolean;
  children?: React.ReactNode;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

const useCollapsibleContext = (): CollapsibleContextValue => {
  const context = React.use(CollapsibleContext);
  if (!context) {
    throw new Error('Collapsible parts must be used within Collapsible');
  }
  return context;
};

const CollapsibleRoot = ({
  className,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  disabled = false,
  variant = 'default',
  children,
  ref,
  ...props
}: CollapsibleProps) => {
  const [isOpen, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const setIsOpen = React.useCallback(
    (open: boolean) => {
      if (!disabled) setOpen(open);
    },
    [disabled, setOpen],
  );

  const id = React.useId();

  const contextValue = React.useMemo<CollapsibleContextValue>(
    () => ({ isOpen, setIsOpen, disabled, variant, id }),
    [isOpen, setIsOpen, disabled, variant, id],
  );

  return (
    <CollapsibleContext value={contextValue}>
      <div
        data-slot="collapsible"
        ref={ref}
        data-state={isOpen ? 'open' : 'closed'}
        data-disabled={disabled ? '' : undefined}
        className={cn(collapsibleVariants({ variant }), className)}
        {...props}
      >
        {children}
      </div>
    </CollapsibleContext>
  );
};

CollapsibleRoot.displayName = 'Collapsible';

const CollapsibleTrigger = ({
  className,
  showChevron = true,
  chevronIcon,
  chevronPosition = 'right',
  asChild = false,
  children,
  onClick,
  ref,
  ...props
}: CollapsibleTriggerProps) => {
  const { isOpen, setIsOpen, disabled, variant, id } = useCollapsibleContext();
  const shouldReduceMotion = useReducedMotion();

  const slot = asChild && React.isValidElement<SlotProps>(children) ? children : null;
  const setSlot = useComposedRef<HTMLButtonElement>(ref, slot?.props.ref);
  const handleClick = chain(onClick, () => setIsOpen(!isOpen));
  const chevron = chevronIcon ?? <ChevronDownIcon className="h-4 w-4 shrink-0" size={16} />;

  if (slot) {
    return React.cloneElement(slot, {
      ...mergeSlotProps(
        {
          id: `${id}-trigger`,
          type: slot.type === 'button' ? 'button' : undefined,
          ...props,
          className,
          onClick: handleClick,
        },
        slot.props,
      ),
      'data-state': isOpen ? 'open' : 'closed',
      'aria-expanded': isOpen,
      'aria-controls': `${id}-content`,
      disabled,
      ref: setSlot,
    });
  }

  return (
    <motion.button
      data-slot="collapsible-trigger"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      onClick={handleClick}
      disabled={disabled}
      data-state={isOpen ? 'open' : 'closed'}
      aria-expanded={isOpen}
      aria-controls={`${id}-content`}
      whileTap={!disabled && !shouldReduceMotion ? tap : undefined}
      transition={springs.snappy}
      className={cn(collapsibleTriggerVariants({ variant }), className)}
      {...props}
    >
      {showChevron && chevronPosition === 'left' && (
        <motion.span
          aria-hidden="true"
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={shouldReduceMotion ? still : springs.snappy}
          className="me-2"
        >
          {chevron}
        </motion.span>
      )}
      <span className="flex-1 text-start">{children}</span>
      {showChevron && chevronPosition === 'right' && (
        <motion.span
          aria-hidden="true"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={shouldReduceMotion ? still : springs.snappy}
          className="ms-2"
        >
          {chevron}
        </motion.span>
      )}
    </motion.button>
  );
};

const CollapsibleContent = ({
  className,
  forceMount = false,
  children,
  onAnimationComplete,
  ref,
  ...props
}: CollapsibleContentProps) => {
  const { isOpen, variant, id } = useCollapsibleContext();
  const shouldReduceMotion = useReducedMotion();
  const [closeSettled, setCloseSettled] = React.useState(!isOpen);
  const state = isOpen ? 'open' : 'closed';

  if (isOpen && closeSettled) setCloseSettled(false);

  return (
    <AnimatePresence initial={false} mode="sync">
      {(isOpen || forceMount) && (
        <motion.div
          data-slot="collapsible-content"
          ref={ref}
          id={`${id}-content`}
          role="region"
          aria-labelledby={`${id}-trigger`}
          data-state={state}
          hidden={forceMount && !isOpen && closeSettled ? true : undefined}
          inert={!isOpen || undefined}
          variants={shouldReduceMotion ? collapseStill : collapse}
          initial="closed"
          animate={state}
          exit="closed"
          onAnimationComplete={(definition) => {
            if (definition === 'closed' && !isOpen) setCloseSettled(true);
            onAnimationComplete?.(definition);
          }}
          style={shouldReduceMotion ? undefined : COLLAPSIBLE_CONTENT_STYLE}
          className={cn(collapsibleContentVariants({ variant }), className)}
          {...props}
        >
          <motion.div
            variants={shouldReduceMotion ? undefined : collapseInner}
            initial="closed"
            animate={state}
            exit="closed"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Collapsible = Object.assign(CollapsibleRoot, {
  Trigger: CollapsibleTrigger,
  Content: CollapsibleContent,
});

export { Collapsible, collapsibleContentVariants, collapsibleTriggerVariants, collapsibleVariants };

export type { CollapsibleContentProps, CollapsibleProps, CollapsibleTriggerProps };
