'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { AlertCircleIcon } from '../icons/alert-circle';
import { CheckIcon } from '../icons/check';
import { ChevronDownIcon } from '../icons/chevron-down';
import { LoaderIcon } from '../icons/loader';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { Roll, STATUS_IN, useChanged } from '../lib/arrival';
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

function Svg({ size = 24, strokeWidth = 2, children, ...props }: IconProps) {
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
      {children}
    </svg>
  );
}

function CircleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8" />
    </Svg>
  );
}

function SkipIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12h7" />
    </Svg>
  );
}

type PlanStepStatus = RunStatus | 'skipped';

type PlanStepStatusLabels = Record<PlanStepStatus, string>;

const DEFAULT_STATUS_LABELS: PlanStepStatusLabels = { ...RUN_LABELS, skipped: 'Skipped' };

const STATUS_ICON: Record<PlanStepStatus, React.ComponentType<IconProps>> = {
  pending: CircleIcon,
  running: LoaderIcon,
  complete: CheckIcon,
  skipped: SkipIcon,
  error: AlertCircleIcon,
};

const STATUS_TONE: Record<PlanStepStatus, string> = {
  ...RUN_TONES,
  pending: 'text-border-interactive',
  skipped: 'text-muted-foreground',
};

interface PlanContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
}

const PlanContext = React.createContext<PlanContextValue | null>(null);

const usePlanContext = (): PlanContextValue => {
  const context = React.use(PlanContext);
  if (!context) {
    throw new Error('Plan parts must be used within Plan');
  }
  return context;
};

interface PlanProps extends React.ComponentProps<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface PlanHeaderProps extends Omit<React.ComponentProps<'button'>, 'title'> {
  title: React.ReactNode;
  completed?: number;
  total?: number;
  progressLabel?: (completed: number, total: number) => string;
}

type PlanContentProps = React.ComponentProps<'ol'>;

interface PlanStepProps extends React.ComponentProps<'li'> {
  status?: PlanStepStatus | LegacyRunStatus;
  description?: React.ReactNode;
  statusLabels?: Partial<PlanStepStatusLabels & Record<LegacyRunStatus, string>>;
}

const PlanRoot = ({
  className,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
  ref,
  ...props
}: PlanProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  const value = React.useMemo<PlanContextValue>(() => ({ open, setOpen, id }), [open, setOpen, id]);

  return (
    <PlanContext value={value}>
      <div
        ref={ref}
        data-slot="plan"
        data-state={open ? 'open' : 'closed'}
        className={cn(
          'bg-card text-card-foreground w-full overflow-hidden rounded-lg shadow-sm',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </PlanContext>
  );
};

PlanRoot.displayName = 'Plan';

const PlanHeader = ({
  className,
  title,
  completed,
  total,
  progressLabel = (done, all) => `${done} of ${all} done`,
  children,
  onClick,
  ref,
  ...props
}: PlanHeaderProps) => {
  const { open, setOpen, id } = usePlanContext();
  const shouldReduceMotion = useReducedMotion();
  const hasProgress = typeof completed === 'number' && typeof total === 'number' && total > 0;
  const ratio = hasProgress ? Math.min(Math.max(completed / total, 0), 1) : 0;

  return (
    <button
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      data-slot="plan-header"
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'bg-well/60 hover:bg-hover-layer focus-visible:ring-ring relative flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        open && 'border-border border-b',
        className,
      )}
      {...props}
    >
      <span className="text-foreground min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
      {children}
      {hasProgress ? (
        <span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
          <span aria-hidden="true">
            <Roll value={completed ?? 0} />/{total}
          </span>
          <span className="sr-only">{progressLabel(completed, total)}</span>
        </span>
      ) : null}
      <motion.span
        aria-hidden="true"
        className="text-muted-foreground flex shrink-0"
        initial={false}
        animate={{ rotate: open ? 180 : 0 }}
        transition={shouldReduceMotion ? still : springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
      {hasProgress ? (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px">
          <span
            data-slot="plan-progress"
            className="bg-foreground/60 block h-full transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${ratio * 100}%` }}
          />
        </span>
      ) : null}
    </button>
  );
};

const PlanContent = ({ className, children, ref, ...props }: PlanContentProps) => {
  const { open, id } = usePlanContext();

  return (
    <CollapsePanel id={id} open={open} arrivals={false}>
      <ol
        ref={ref}
        data-slot="plan-content"
        className={cn('flex flex-col gap-2.5 px-3 py-3', className)}
        {...props}
      >
        {children}
      </ol>
    </CollapsePanel>
  );
};

const PlanStep = ({
  className,
  status: statusProp = 'pending',
  description,
  statusLabels,
  children,
  ref,
  ...props
}: PlanStepProps) => {
  const status = resolveStatus<PlanStepStatus>(statusProp);
  const StatusIcon = STATUS_ICON[status];
  const statusChanged = useChanged(status);
  const statusLabel =
    statusLabels?.[status] ?? statusLabels?.[statusProp] ?? DEFAULT_STATUS_LABELS[status];

  return (
    <li
      ref={ref}
      data-slot="plan-step"
      data-status={status}
      aria-current={status === 'running' ? 'step' : undefined}
      className={cn('flex gap-2.5 text-sm', className)}
      {...props}
    >
      <span
        key={status}
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex size-4 shrink-0 items-center justify-center',
          STATUS_TONE[status],
          status === 'running' ? 'motion-safe:animate-spin' : statusChanged && STATUS_IN,
        )}
      >
        <StatusIcon size={14} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            status === 'running' ? 'text-foreground font-medium' : 'text-muted-foreground',
            status === 'skipped' && 'line-through',
          )}
        >
          {children}
          <span className="sr-only">{`, ${statusLabel}`}</span>
        </span>
        {description ? (
          <span className="text-muted-foreground text-xs leading-relaxed">{description}</span>
        ) : null}
      </span>
    </li>
  );
};

const Plan = Object.assign(PlanRoot, {
  Header: PlanHeader,
  Content: PlanContent,
  Step: PlanStep,
});

export { Plan };
export type {
  PlanContentProps,
  PlanHeaderProps,
  PlanProps,
  PlanStepProps,
  PlanStepStatus,
  PlanStepStatusLabels,
};
