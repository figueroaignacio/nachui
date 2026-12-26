'use client';

import { cva } from 'class-variance-authority';
import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { getNavigationIndex } from '../lib/collection';
import { collapse, collapseInner, collapseStill, springs, still, tap } from '../lib/motion';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

const CHEVRON_VARIANTS = {
  open: { rotate: 180 },
  closed: { rotate: 0 },
} as const;

const PLEAT_VARIANTS: Variants = {
  open: { d: 'M5 12 L12 12 L19 12' },
  closed: { d: 'M5 9 L12 15 L19 9' },
};

const PLUS_VARIANTS = {
  open: { rotate: 90 },
  closed: { rotate: 0 },
} as const;

const unfold: Variants = {
  closed: { rotateX: -70, transition: { duration: 0.12 } },
  open: { rotateX: 0, transition: springs.smooth },
};

const CHEVRON_STYLE = { willChange: 'transform' } as const;

const CONTENT_STYLE = { willChange: 'opacity, transform, filter' } as const;

const UNFOLD_STYLE = { transformOrigin: 'top', transformPerspective: 700 } as const;

type AccordionVariant = 'bellows' | 'split' | 'slot' | 'plain';

const PLEAT_CLIP =
  '[clip-path:polygon(var(--pleat-top)_0,calc(100%_-_var(--pleat-top))_0,calc(100%_-_var(--pleat-bottom))_100%,var(--pleat-bottom)_100%)]';

const SHAPE_MOTION =
  'duration-300 ease-[cubic-bezier(0.3,1.25,0.5,1)] motion-reduce:transition-none';

const accordionVariants = cva('w-full', {
  variants: {
    variant: {
      bellows: [
        '[--accordion-fold:0.875rem] [--accordion-sheet:var(--card)]',
        '[--accordion-rest:var(--secondary)] dark:[--accordion-rest:var(--surface-muted)]',
        '[--accordion-edge:color-mix(in_oklab,var(--foreground)_13%,var(--accordion-rest))]',
      ],
      split: '[--accordion-gap:0.75rem] [--accordion-sheet:var(--card)]',
      slot: [
        '[--accordion-sheet:var(--card)]',
        '[--accordion-rest:var(--secondary)] dark:[--accordion-rest:var(--background)]',
        '[--accordion-edge:color-mix(in_oklab,var(--foreground)_13%,var(--accordion-rest))]',
        'overflow-hidden rounded-lg bg-(--accordion-sheet) shadow-sm',
      ],
      plain: 'space-y-2',
    },
  },
});

const itemVariants = cva('', {
  variants: {
    variant: {
      bellows: [
        '[--pleat-bottom:0px] [--pleat-fill:var(--accordion-sheet)] [--pleat-top:0px]',
        'data-[pleat-top=in]:[--pleat-top:var(--accordion-fold)]',
        'data-[pleat-bottom=in]:[--pleat-bottom:var(--accordion-fold)]',
        'data-[pleat-top=in]:data-[state=closed]:[--pleat-fill:var(--accordion-rest)]',
        '[&:last-child>[data-slot=accordion-content]]:border-b',
        '[&:last-child[data-state=closed]>[data-slot=accordion-heading]]:pb-px',
      ],
      split: [
        'overflow-hidden bg-(--accordion-sheet) shadow-xs data-[state=open]:shadow-md',
        'mt-px first:mt-0 not-first:data-[state=open]:mt-(--accordion-gap)',
        '[[data-state=open]+&]:mt-(--accordion-gap)',
        'first:rounded-t-lg last:rounded-b-lg data-[state=open]:rounded-lg',
        '[[data-state=open]+&]:rounded-t-lg [&:has(+[data-state=open])]:rounded-b-lg',
        'transition-[margin,border-radius,box-shadow]',
        SHAPE_MOTION,
      ],
      slot: 'overflow-hidden border-border border-t first:border-t-0',
      plain: 'border-border overflow-hidden border-b last:border-0',
    },
  },
});

const headingVariants = cva('m-0! flex', {
  variants: {
    variant: {
      bellows: ['bg-(--accordion-edge) pt-px transition-[clip-path]', PLEAT_CLIP, SHAPE_MOTION],
      split: '',
      slot: '',
      plain: '',
    },
  },
});

const FOCUS_RING =
  'after:pointer-events-none after:absolute after:inset-1.5 after:rounded-sm focus-visible:after:ring-2 focus-visible:after:ring-ring';

const triggerVariants = cva(
  'group flex w-full items-center justify-between text-start text-sm font-medium outline-none',
  {
    variants: {
      variant: {
        bellows: [
          'data-[state=closed]:hover:bg-hover-layer relative mx-px min-h-14 gap-4 bg-(--pleat-fill) px-[calc(var(--accordion-fold)+1rem)] py-4',
          'transition-[clip-path,background-color]',
          PLEAT_CLIP,
          SHAPE_MOTION,
          FOCUS_RING,
          'after:inset-x-[calc(var(--accordion-fold)+0.25rem)]',
        ],
        split: [
          'data-[state=closed]:hover:bg-hover-layer relative min-h-14 gap-4 px-5 py-4',
          FOCUS_RING,
        ],
        slot: [
          'data-[state=closed]:hover:bg-hover-layer relative min-h-15 overflow-hidden py-4 ps-5 pe-22',
          FOCUS_RING,
          'after:z-10',
        ],
        plain:
          'hover:text-muted-foreground ring-offset-background focus-visible:ring-ring rounded-sm py-3.5 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2',
      },
    },
  },
);

const contentVariants = cva('overflow-hidden text-sm', {
  variants: {
    variant: {
      bellows: 'relative -mt-px border-x border-(--accordion-edge) bg-(--accordion-sheet)',
      split: '',
      slot: 'bg-(--accordion-rest)',
      plain: '',
    },
  },
});

const innerVariants = cva('text-muted-foreground', {
  variants: {
    variant: {
      bellows: 'px-[calc(var(--accordion-fold)+1rem)] pt-1 pb-6',
      split: 'px-5 pb-5',
      slot: 'px-5 pt-4 pb-5',
      plain: 'pt-0 pb-4',
    },
  },
});

const INNER_MOTION: Record<AccordionVariant, Variants | undefined> = {
  bellows: unfold,
  split: collapseInner,
  slot: undefined,
  plain: collapseInner,
};

const foldPleats = (root: HTMLElement) => {
  const items = Array.from(
    root.querySelectorAll<HTMLElement>('[data-slot="accordion-item"]'),
  ).filter((item) => item.closest('[data-slot="accordion"]') === root);
  let edge = 'out';
  for (const item of items) {
    item.dataset.pleatTop = edge;
    edge = item.dataset.state === 'open' || edge === 'in' ? 'out' : 'in';
    item.dataset.pleatBottom = edge;
  }
};

type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type AccordionContextValue = {
  type: 'single' | 'multiple';
  openItems: string[];
  toggleItem: (value: string) => void;
  baseId: string;
  headingLevel: AccordionHeadingLevel;
  variant: AccordionVariant;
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

const AccordionItemContext = React.createContext<string | null>(null);

const useItemValue = (value: string | undefined) => {
  const itemValue = React.use(AccordionItemContext);
  const resolved = value ?? itemValue;
  if (resolved === null) {
    throw new Error('Accordion.Trigger and Accordion.Content need a value or an Accordion.Item');
  }
  return resolved;
};

interface AccordionProps extends Omit<React.ComponentProps<'div'>, 'defaultValue'> {
  variant?: AccordionVariant;
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  headingLevel?: AccordionHeadingLevel;
}

const AccordionRoot = ({
  variant = 'bellows',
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
  const rootRef = React.useRef<HTMLDivElement>(null);
  const composedRef = useComposedRef(rootRef, ref);

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || variant !== 'bellows') return;
    foldPleats(root);
    const observer = new MutationObserver(() => foldPleats(root));
    observer.observe(root, { childList: true, subtree: true, attributeFilter: ['data-state'] });
    return () => observer.disconnect();
  }, [variant]);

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
    () => ({ type, openItems, toggleItem, baseId, headingLevel, variant }),
    [type, openItems, toggleItem, baseId, headingLevel, variant],
  );

  return (
    <AccordionContext value={contextValue}>
      <div
        data-slot="accordion"
        ref={composedRef}
        data-accordion-root=""
        data-variant={variant}
        className={cn(accordionVariants({ variant }), className)}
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

const AccordionItem = ({ value, children, className, ref, ...props }: AccordionItemProps) => {
  const { openItems, variant } = useAccordionContext();
  return (
    <AccordionItemContext value={value}>
      <div
        data-slot="accordion-item"
        ref={ref}
        data-state={openItems.includes(value) ? 'open' : 'closed'}
        className={cn(itemVariants({ variant }), className)}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext>
  );
};

const AccordionIcon = ({ variant, isOpen }: { variant: AccordionVariant; isOpen: boolean }) => {
  const transition = useReducedMotion() ? still : springs.snappy;

  return (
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
      variants={variant === 'plain' ? CHEVRON_VARIANTS : undefined}
      initial={false}
      animate={isOpen ? 'open' : 'closed'}
      transition={transition}
      style={variant === 'plain' ? CHEVRON_STYLE : undefined}
    >
      {variant === 'plain' && <path d="m6 9 6 6 6-6" />}
      {variant === 'split' && (
        <>
          <path d="M5 12h14" />
          <motion.path d="M12 5v14" variants={PLUS_VARIANTS} transition={transition} />
        </>
      )}
      {(variant === 'bellows' || variant === 'slot') && (
        <motion.path variants={PLEAT_VARIANTS} transition={transition} />
      )}
    </motion.svg>
  );
};

interface AccordionTriggerProps extends Omit<
  HTMLMotionProps<'button'>,
  'children' | 'id' | 'value'
> {
  children?: React.ReactNode;
  value?: string;
  headingLevel?: AccordionHeadingLevel;
}

const AccordionTrigger = ({
  children,
  value: valueProp,
  className,
  headingLevel,
  onClick,
  onKeyDown,
  ref,
  ...props
}: AccordionTriggerProps) => {
  const context = useAccordionContext();
  const { openItems, toggleItem, baseId, variant } = context;
  const value = useItemValue(valueProp);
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
    <Heading data-slot="accordion-heading" className={headingVariants({ variant })}>
      <motion.button
        data-slot="accordion-trigger"
        ref={ref}
        id={triggerId}
        type="button"
        data-accordion-trigger=""
        data-state={isOpen ? 'open' : 'closed'}
        aria-controls={isOpen ? contentId : undefined}
        aria-expanded={isOpen}
        onClick={chain(onClick, () => toggleItem(value))}
        onKeyDown={chain(onKeyDown, handleKeyDown)}
        whileTap={shouldReduceMotion || variant !== 'plain' ? undefined : tap}
        transition={springs.snappy}
        className={cn(triggerVariants({ variant }), className)}
        {...props}
      >
        {children}
        {variant === 'slot' ? (
          <span
            aria-hidden="true"
            className={cn(
              'absolute end-5 -bottom-6 flex size-13 justify-center rounded-full bg-(--accordion-rest) pt-1.5 transition-transform group-hover:-translate-y-0.5 group-active:translate-y-0',
              !isOpen && 'ring-1 ring-(--accordion-edge) ring-inset',
              SHAPE_MOTION,
            )}
          >
            <AccordionIcon variant={variant} isOpen={isOpen} />
          </span>
        ) : (
          <AccordionIcon variant={variant} isOpen={isOpen} />
        )}
      </motion.button>
    </Heading>
  );
};

interface AccordionContentProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'id'> {
  children?: React.ReactNode;
  value?: string;
}

const AccordionContent = ({
  children,
  value: valueProp,
  className,
  ref,
  ...props
}: AccordionContentProps) => {
  const { openItems, baseId, variant } = useAccordionContext();
  const value = useItemValue(valueProp);
  const innerMotion = INNER_MOTION[variant];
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
          className={cn(contentVariants({ variant }), className)}
          {...props}
        >
          <motion.div
            variants={shouldReduceMotion ? undefined : innerMotion}
            initial="closed"
            animate="open"
            exit="closed"
            style={
              shouldReduceMotion || !innerMotion
                ? undefined
                : variant === 'bellows'
                  ? UNFOLD_STYLE
                  : CONTENT_STYLE
            }
            className={innerVariants({ variant })}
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
  AccordionVariant,
};
