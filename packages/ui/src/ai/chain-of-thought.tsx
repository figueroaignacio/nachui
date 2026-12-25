'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { AlertCircleIcon } from '../icons/alert-circle';
import { ChevronDownIcon } from '../icons/chevron-down';
import { DotIcon } from '../icons/dot';
import { RouteIcon } from '../icons/route';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { ARRIVE, STATUS_IN, useArrival, useChanged } from '../lib/arrival';
import { springs, still } from '../lib/motion';
import { chain } from '../lib/slot';
import {
  type LegacyRunStatus,
  resolveStatus,
  type RunStatus,
  RUN_LABELS,
  RUN_TONES,
} from '../lib/status';
import { useControllableState } from '../lib/use-controllable-state';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

type ChainOfThoughtStatus = RunStatus;

type ChainOfThoughtStatusLabels = Record<ChainOfThoughtStatus, string>;

interface ChainOfThoughtContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
}

const ChainOfThoughtContext = React.createContext<ChainOfThoughtContextValue | null>(null);

const useChainOfThoughtContext = (): ChainOfThoughtContextValue => {
  const context = React.use(ChainOfThoughtContext);
  if (!context) {
    throw new Error('ChainOfThought parts must be used within ChainOfThought');
  }
  return context;
};

interface ChainOfThoughtProps extends React.ComponentProps<'div'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

type ChainOfThoughtHeaderProps = React.ComponentProps<'button'>;
type ChainOfThoughtContentProps = React.ComponentProps<'div'>;

interface ChainOfThoughtStepProps extends React.ComponentProps<'div'> {
  icon?: React.ComponentType<IconProps>;
  label: React.ReactNode;
  description?: React.ReactNode;
  status?: ChainOfThoughtStatus | LegacyRunStatus;
  statusLabels?: Partial<ChainOfThoughtStatusLabels & Record<LegacyRunStatus, string>>;
}

type ChainOfThoughtSearchResultsProps = React.ComponentProps<'div'>;
type ChainOfThoughtSearchResultProps = React.ComponentProps<'span'>;

interface ChainOfThoughtImageProps extends React.ComponentProps<'div'> {
  caption?: React.ReactNode;
}

const STATUS_TONE: Record<ChainOfThoughtStatus, string> = {
  ...RUN_TONES,
  complete: 'text-foreground',
};

const ChainOfThoughtRoot = ({
  className,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ref,
  ...props
}: ChainOfThoughtProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  const value = React.useMemo<ChainOfThoughtContextValue>(
    () => ({ open, setOpen, id }),
    [open, setOpen, id],
  );

  return (
    <ChainOfThoughtContext value={value}>
      <div
        data-slot="chain-of-thought"
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        className={cn('flex w-full flex-col gap-1', className)}
        {...props}
      >
        {children}
      </div>
    </ChainOfThoughtContext>
  );
};

ChainOfThoughtRoot.displayName = 'ChainOfThought';

const ChainOfThoughtHeader = ({
  className,
  children = 'Chain of thought',
  onClick,
  ref,
  ...props
}: ChainOfThoughtHeaderProps) => {
  const { open, setOpen, id } = useChainOfThoughtContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      data-slot="chain-of-thought-header"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring -my-0.5 flex min-h-6 w-fit max-w-full items-center gap-2 rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:-my-2 pointer-coarse:min-h-9',
        className,
      )}
      {...props}
    >
      <RouteIcon size={15} className="shrink-0" />
      <span className="min-w-0 truncate text-start">{children}</span>
      <motion.span
        aria-hidden="true"
        className="flex shrink-0"
        initial={false}
        animate={{ rotate: open ? 180 : 0 }}
        transition={shouldReduceMotion ? still : springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
    </button>
  );
};

const ChainOfThoughtContent = ({
  className,
  children,
  ref,
  ...props
}: ChainOfThoughtContentProps) => {
  const { open, id } = useChainOfThoughtContext();

  return (
    <CollapsePanel ref={ref} id={id} open={open}>
      <div
        data-slot="chain-of-thought-content"
        role="list"
        className={cn('flex flex-col gap-3 pt-2', className)}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const ChainOfThoughtStep = ({
  className,
  icon,
  label,
  description,
  status: statusProp = 'complete',
  statusLabels,
  children,
  ref,
  ...props
}: ChainOfThoughtStepProps) => {
  const status = resolveStatus<ChainOfThoughtStatus>(statusProp);
  const statusLabel = statusLabels?.[status] ?? statusLabels?.[statusProp] ?? RUN_LABELS[status];
  const statusChanged = useChanged(status);
  const Icon = icon ?? (status === 'error' ? AlertCircleIcon : DotIcon);

  const indicator = (
    <span
      key={status}
      aria-hidden="true"
      className={cn(
        'bg-secondary text-muted-foreground relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full',
        status === 'complete' && 'text-foreground',
        status === 'error' && 'text-destructive-text',
        statusChanged && STATUS_IN,
      )}
    >
      <Icon size={12} />
    </span>
  );

  return (
    <div
      data-slot="chain-of-thought-step"
      ref={ref}
      role="listitem"
      aria-current={status === 'running' ? 'step' : undefined}
      data-status={status}
      className={cn(
        'group/step relative flex gap-3 text-sm',
        'before:bg-border before:absolute before:start-[9px] before:top-5 before:bottom-[-0.75rem] before:w-px before:content-[""]',
        'last:before:hidden',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'flex shrink-0 self-start',
          status === 'running' && 'motion-safe:animate-pulse',
        )}
      >
        {indicator}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pb-1">
        <span className={cn('leading-tight font-medium', STATUS_TONE[status])}>
          {label}
          <span className="sr-only">{`, ${statusLabel}`}</span>
        </span>
        {description && (
          <span className="text-muted-foreground text-xs leading-relaxed">{description}</span>
        )}
        {children}
      </div>
    </div>
  );
};

const ChainOfThoughtSearchResults = ({
  className,
  ref,
  ...props
}: ChainOfThoughtSearchResultsProps) => {
  const arrived = useArrival();

  return (
    <div
      data-slot="chain-of-thought-search-results"
      ref={ref}
      className={cn('flex origin-left flex-wrap gap-1.5', arrived && ARRIVE, className)}
      {...props}
    />
  );
};

const ChainOfThoughtSearchResult = ({
  className,
  children,
  ref,
  ...props
}: ChainOfThoughtSearchResultProps) => {
  return (
    <span
      data-slot="chain-of-thought-search-result"
      ref={ref}
      className={cn(
        'bg-secondary text-secondary-foreground inline-flex max-w-full min-w-0 items-center gap-1 overflow-hidden rounded-sm px-1.5 py-0.5 text-[11px] shadow-xs [&>svg]:size-3 [&>svg]:shrink-0',
        className,
      )}
      {...props}
    >
      {React.Children.map(children, (child) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <span className="min-w-0 truncate">{child}</span>
        ) : (
          child
        ),
      )}
    </span>
  );
};

const ChainOfThoughtImage = ({
  className,
  caption,
  children,
  ref,
  ...props
}: ChainOfThoughtImageProps) => {
  return (
    <div
      data-slot="chain-of-thought-image"
      ref={ref}
      className={cn('flex flex-col gap-1.5', className)}
      {...props}
    >
      <div className="bg-muted/40 overflow-hidden rounded-md p-2">{children}</div>
      {caption && <span className="text-muted-foreground text-xs">{caption}</span>}
    </div>
  );
};

const ChainOfThought = Object.assign(ChainOfThoughtRoot, {
  Header: ChainOfThoughtHeader,
  Content: ChainOfThoughtContent,
  Step: ChainOfThoughtStep,
  SearchResults: ChainOfThoughtSearchResults,
  SearchResult: ChainOfThoughtSearchResult,
  Image: ChainOfThoughtImage,
});

export { ChainOfThought };
export type {
  ChainOfThoughtContentProps,
  ChainOfThoughtHeaderProps,
  ChainOfThoughtImageProps,
  ChainOfThoughtProps,
  ChainOfThoughtSearchResultProps,
  ChainOfThoughtSearchResultsProps,
  ChainOfThoughtStatus,
  ChainOfThoughtStatusLabels,
  ChainOfThoughtStepProps,
};
