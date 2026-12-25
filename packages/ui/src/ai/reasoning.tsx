'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { ChevronDownIcon } from '../icons/chevron-down';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { springs, still } from '../lib/motion';
import { chain, useComposedRef } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function BrainIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M12 5.5a3 3 0 0 0-5.3 1.9A3.4 3.4 0 0 0 5.6 14a4 4 0 0 0 6.4 4.5Z" />
      <path d="M12 5.5a3 3 0 0 1 5.3 1.9 3.4 3.4 0 0 1 1.1 6.6A4 4 0 0 1 12 18.5Z" />
      <path d="M6.8 7.6a3 3 0 0 0 2.7 3.4" />
      <path d="M17.2 7.6a3 3 0 0 1-2.7 3.4" />
    </svg>
  );
}

interface ReasoningContextValue {
  isStreaming: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  duration: number | undefined;
  id: string;
}

const ReasoningContext = React.createContext<ReasoningContextValue | null>(null);

const useReasoning = (): ReasoningContextValue => {
  const context = React.use(ReasoningContext);
  if (!context) {
    throw new Error('Reasoning parts must be used within Reasoning');
  }
  return context;
};

interface ReasoningProps extends React.ComponentProps<'div'> {
  isStreaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
}

interface ReasoningTriggerProps extends React.ComponentProps<'button'> {
  getLabel?: (isStreaming: boolean, duration?: number) => React.ReactNode;
}

type ReasoningContentProps = React.ComponentProps<'div'>;

const defaultLabel = (isStreaming: boolean, duration?: number): React.ReactNode => {
  if (isStreaming) return 'Thinking…';
  if (duration === undefined) return 'Reasoning';
  return `Thought for ${duration} second${duration === 1 ? '' : 's'}`;
};

const ReasoningRoot = ({
  className,
  isStreaming = false,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  duration: controlledDuration,
  children,
  onPointerEnter,
  onPointerLeave,
  ref,
  ...props
}: ReasoningProps) => {
  const [isOpen, setIsOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [trackedDuration, setTrackedDuration] = React.useState<number | undefined>(undefined);
  const startedAt = React.useRef<number | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const hoveredRef = React.useRef(false);
  const id = React.useId();

  const setRefs = useComposedRef<HTMLDivElement>(rootRef, ref);

  React.useEffect(() => {
    if (isStreaming) {
      startedAt.current = Date.now();
      setIsOpen(true);
      return;
    }

    if (startedAt.current !== null) {
      setTrackedDuration(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)));
      startedAt.current = null;
      const root = rootRef.current;
      const engaged =
        hoveredRef.current || (root !== null && root.contains(document.activeElement));
      if (!engaged) setIsOpen(false);
    }
  }, [isStreaming, setIsOpen]);

  const duration = controlledDuration ?? (isStreaming ? undefined : trackedDuration);

  const value = React.useMemo<ReasoningContextValue>(
    () => ({ isStreaming, isOpen, setIsOpen, duration, id }),
    [isStreaming, isOpen, setIsOpen, duration, id],
  );

  return (
    <ReasoningContext value={value}>
      <div
        data-slot="reasoning"
        ref={setRefs}
        data-state={isOpen ? 'open' : 'closed'}
        data-streaming={isStreaming ? '' : undefined}
        onPointerEnter={(event) => {
          hoveredRef.current = true;
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          hoveredRef.current = false;
          onPointerLeave?.(event);
        }}
        className={cn('flex w-full flex-col gap-1', className)}
        {...props}
      >
        {children}
      </div>
    </ReasoningContext>
  );
};

ReasoningRoot.displayName = 'Reasoning';

const ReasoningTrigger = ({
  className,
  getLabel = defaultLabel,
  children,
  onClick,
  ref,
  ...props
}: ReasoningTriggerProps) => {
  const { isStreaming, isOpen, setIsOpen, duration, id } = useReasoning();
  const shouldReduceMotion = useReducedMotion();

  const label = children ?? getLabel(isStreaming, duration);

  return (
    <button
      data-slot="reasoning-trigger"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={isOpen}
      aria-controls={isOpen ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setIsOpen(!isOpen))}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring -my-0.5 flex min-h-6 w-fit items-center gap-1.5 rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:-my-2 pointer-coarse:min-h-9',
        className,
      )}
      {...props}
    >
      <BrainIcon size={15} className="shrink-0" />
      <span className={cn(isStreaming && 'motion-safe:animate-pulse')}>{label}</span>
      <motion.span
        aria-hidden="true"
        className="flex shrink-0"
        initial={false}
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={shouldReduceMotion ? still : springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
    </button>
  );
};

const ReasoningContent = ({ className, children, ref, ...props }: ReasoningContentProps) => {
  const { isOpen, id } = useReasoning();

  return (
    <CollapsePanel ref={ref} id={id} open={isOpen} arrivals={false}>
      <div
        data-slot="reasoning-content"
        className={cn(
          'border-border text-muted-foreground ms-[7px] mt-1 border-s ps-4 text-sm leading-relaxed',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const Reasoning = Object.assign(ReasoningRoot, {
  Trigger: ReasoningTrigger,
  Content: ReasoningContent,
});

export { Reasoning, useReasoning };
export type { ReasoningContentProps, ReasoningProps, ReasoningTriggerProps };
