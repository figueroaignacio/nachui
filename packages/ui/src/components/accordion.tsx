'use client';

import { AnimatePresence, type HTMLMotionProps, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { getNavigationIndex } from '../lib/collection';
import { collapse, collapseInner, collapseStill, springs, still, tap } from '../lib/motion';
import { chain } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

const CHEVRON_VARIANTS = {
  open: { rotate: 180 },
  closed: { rotate: 0 },
} as const;

const CHEVRON_STYLE = { willChange: 'transform' } as const;

const CONTENT_STYLE = { willChange: 'opacity, transform, filter' } as const;

type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type AccordionContextValue = {
  type: 'single' | 'multiple';
  openItems: string[];
  toggleItem: (value: string) => void;
  baseId: string;
  headingLevel: AccordionHeadingLevel;
};

const slugify = (value: string) => value.replace(/[^a-zA-Z0-9-]/gi, '');

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

const useAccordionContext = () => {
  const context = React.use(AccordionContext);
  if (!context) {
    throw new Error('Accordion parts must be used within Accordion');
  }
  return context;
};

interface AccordionProps extends Omit<React.ComponentProps<'div'>, 'defaultValue'> {
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  headingLevel?: AccordionHeadingLevel;
}

const AccordionRoot = ({
  type = 'single',
  defaultValue,
  children,
  className,
  value,
  onValueChange,
  headingLevel = 3,
  ref,
  ...props
}: AccordionProps) => {
  const [openItems, setOpenItems] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ? [defaultValue].flat() : [],
    onChange: onValueChange,
  });
  const baseId = React.useId();

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      setOpenItems((prev) => {
        if (type === 'single') {
          return prev.includes(itemValue) ? [] : [itemValue];
        }
        return prev.includes(itemValue)
          ? prev.filter((v) => v !== itemValue)
          : [...prev, itemValue];
      });
    },
    [type, setOpenItems],
  );

  const contextValue = React.useMemo<AccordionContextValue>(
    () => ({ type, openItems, toggleItem, baseId, headingLevel }),
    [type, openItems, toggleItem, baseId, headingLevel],
  );

  return (
    <AccordionContext value={contextValue}>
      <div
        data-slot="accordion"
        ref={ref}
        data-accordion-root=""
        className={cn('w-full space-y-2', className)}
        {...props}
      >
        {children}
      </div>
    </AccordionContext>
  );
};

AccordionRoot.displayName = 'Accordion';

interface AccordionItemProps extends React.ComponentProps<'div'> {
  value: string;
}

const AccordionItem = ({
  value: _value,
  children,
  className,
  ref,
  ...props
}: AccordionItemProps) => {
  return (
    <div
      data-slot="accordion-item"
      ref={ref}
      className={cn('border-border overflow-hidden border-b last:border-0', className)}
      {...props}
    >
      {children}
    </div>
  );
};

interface AccordionTriggerProps extends Omit<
  HTMLMotionProps<'button'>,
  'children' | 'id' | 'value'
> {
  children?: React.ReactNode;
  value: string;
  headingLevel?: AccordionHeadingLevel;
}

const AccordionTrigger = ({
  children,
  value,
  className,
  headingLevel,
  onClick,
  onKeyDown,
  ref,
  ...props
}: AccordionTriggerProps) => {
  const context = useAccordionContext();
  const { openItems, toggleItem, baseId } = context;
  const Heading = `h${headingLevel ?? context.headingLevel}` as const;
  const isOpen = openItems.includes(value);
  const shouldReduceMotion = useReducedMotion();
  const triggerId = `${baseId}-trigger-${slugify(value)}`;
  const contentId = `${baseId}-content-${slugify(value)}`;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;

    const root = e.currentTarget.closest<HTMLElement>('[data-accordion-root]');
    if (!root) return;

    const triggers = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]'),
    );
    const currentIndex = triggers.indexOf(e.currentTarget);
    if (currentIndex < 0) return;

    e.preventDefault();
    const nextIndex = getNavigationIndex(e.key, currentIndex, triggers.length);
    if (nextIndex !== null) triggers[nextIndex]?.focus();
  };

  return (
    <Heading className="flex">
      <motion.button
        data-slot="accordion-trigger"
        ref={ref}
        id={triggerId}
        type="button"
        data-accordion-trigger=""
        aria-controls={isOpen ? contentId : undefined}
        aria-expanded={isOpen}
        onClick={chain(onClick, () => toggleItem(value))}
        onKeyDown={chain(onKeyDown, handleKeyDown)}
        whileTap={shouldReduceMotion ? undefined : tap}
        transition={springs.snappy}
        className={cn(
          'group hover:text-muted-foreground ring-offset-background focus-visible:ring-ring flex w-full items-center justify-between rounded-sm py-3.5 text-start text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          className,
        )}
        {...props}
      >
        {children}
        <motion.svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-muted-foreground group-hover:text-foreground h-4 w-4 shrink-0 transition-colors"
          variants={CHEVRON_VARIANTS}
          animate={isOpen ? 'open' : 'closed'}
          transition={shouldReduceMotion ? still : springs.snappy}
          style={CHEVRON_STYLE}
        >
          <path d="m6 9 6 6 6-6" />
        </motion.svg>
      </motion.button>
    </Heading>
  );
};

interface AccordionContentProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id'> {
  children?: React.ReactNode;
  value: string;
}

const AccordionContent = ({ children, value, className, ref, ...props }: AccordionContentProps) => {
  const { openItems, baseId } = useAccordionContext();
  const isOpen = openItems.includes(value);
  const shouldReduceMotion = useReducedMotion();
  const triggerId = `${baseId}-trigger-${slugify(value)}`;
  const contentId = `${baseId}-content-${slugify(value)}`;

  return (
    <AnimatePresence initial={false} mode="wait">
      {isOpen && (
        <motion.div
          data-slot="accordion-content"
          ref={ref}
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
          key="content"
          variants={shouldReduceMotion ? collapseStill : collapse}
          initial="closed"
          animate="open"
          exit="closed"
          className={cn('overflow-hidden text-sm', className)}
          {...props}
        >
          <motion.div
            variants={shouldReduceMotion ? undefined : collapseInner}
            initial="closed"
            animate="open"
            exit="closed"
            style={shouldReduceMotion ? undefined : CONTENT_STYLE}
            className="text-muted-foreground pt-0 pb-4"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Accordion = Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
});

export { Accordion };
export type {
  AccordionContentProps,
  AccordionHeadingLevel,
  AccordionItemProps,
  AccordionProps,
  AccordionTriggerProps,
};
