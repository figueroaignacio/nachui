'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { AlertCircleIcon } from '../icons/alert-circle';
import { CheckIcon } from '../icons/check';
import { ChevronDownIcon } from '../icons/chevron-down';
import { DotIcon } from '../icons/dot';
import { LoaderIcon } from '../icons/loader';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { ARRIVE, STATUS_IN, useArrival, useChanged } from '../lib/arrival';
import { springs, still } from '../lib/motion';
import { chain } from '../lib/slot';
import { type RunStatus, RUN_LABELS, RUN_TONES } from '../lib/status';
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

function BranchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="7" cy="6.5" r="2.5" />
      <circle cx="17" cy="6.5" r="2.5" />
      <path d="M7 9v11" />
      <path d="M17 9v1.5a5 5 0 0 1-5 5H7" />
    </Svg>
  );
}

function StopIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" />
    </Svg>
  );
}

type SubagentStatus = RunStatus | 'stopped';

type SubagentStatusLabels = Record<SubagentStatus, string>;

const DEFAULT_STATUS_LABELS: SubagentStatusLabels = { ...RUN_LABELS, stopped: 'Stopped' };

const STATUS_ICON: Record<SubagentStatus, React.ComponentType<IconProps>> = {
  pending: DotIcon,
  running: LoaderIcon,
  complete: CheckIcon,
  error: AlertCircleIcon,
  stopped: StopIcon,
};

const STATUS_TONE: Record<SubagentStatus, string> = {
  ...RUN_TONES,
  stopped: 'text-muted-foreground',
};

interface SubagentContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  status: SubagentStatus;
  id: string;
}

const SubagentContext = React.createContext<SubagentContextValue | null>(null);

const useSubagentContext = (): SubagentContextValue => {
  const context = React.use(SubagentContext);
  if (!context) {
    throw new Error('Subagent parts must be used within Subagent');
  }
  return context;
};

interface SubagentProps extends React.ComponentProps<'div'> {
  status?: SubagentStatus;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface SubagentHeaderProps extends React.ComponentProps<'button'> {
  name: string;
  task?: React.ReactNode;
  meta?: React.ReactNode;
  statusLabels?: Partial<SubagentStatusLabels>;
}

type SubagentContentProps = React.ComponentProps<'div'>;

interface SubagentResultProps extends React.ComponentProps<'div'> {
  label?: string;
}

const SubagentRoot = ({
  className,
  status = 'complete',
  defaultOpen,
  open: controlledOpen,
  onOpenChange,
  children,
  ref,
  ...props
}: SubagentProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen ?? status === 'running',
    onChange: onOpenChange,
  });
  const id = React.useId();

  const value = React.useMemo<SubagentContextValue>(
    () => ({ open, setOpen, status, id }),
    [open, setOpen, status, id],
  );

  return (
    <SubagentContext value={value}>
      <div
        ref={ref}
        data-slot="subagent"
        data-state={open ? 'open' : 'closed'}
        data-status={status}
        className={cn('flex w-full min-w-0 flex-col', className)}
        {...props}
      >
        {children}
      </div>
    </SubagentContext>
  );
};

SubagentRoot.displayName = 'Subagent';

const SubagentHeader = ({
  className,
  name,
  task,
  meta,
  statusLabels,
  onClick,
  ref,
  ...props
}: SubagentHeaderProps) => {
  const { open, setOpen, status, id } = useSubagentContext();
  const shouldReduceMotion = useReducedMotion();
  const StatusIcon = STATUS_ICON[status];
  const statusChanged = useChanged(status);
  const statusLabel = statusLabels?.[status] ?? DEFAULT_STATUS_LABELS[status];

  return (
    <button
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      data-slot="subagent-header"
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'hover:bg-hover-layer focus-visible:ring-ring flex w-full items-center gap-3 rounded-lg bg-[color-mix(in_oklab,var(--well)_60%,var(--card))] px-3 py-2.5 text-start shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="text-muted-foreground flex shrink-0">
        <BranchIcon size={14} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-foreground truncate font-mono text-xs">{name}</span>
        {task ? <span className="text-muted-foreground truncate text-xs">{task}</span> : null}
      </span>
      {meta ? (
        <span className="text-muted-foreground hidden shrink-0 font-mono text-xs tabular-nums sm:inline">
          {meta}
        </span>
      ) : null}
      <span className={cn('flex shrink-0 items-center', STATUS_TONE[status])}>
        <span
          key={status}
          aria-hidden="true"
          className={cn(
            'flex',
            status === 'running' ? 'motion-safe:animate-spin' : statusChanged && STATUS_IN,
          )}
        >
          <StatusIcon size={14} />
        </span>
        <span className="sr-only">{statusLabel}</span>
      </span>
      <motion.span
        aria-hidden="true"
        className="text-muted-foreground flex shrink-0"
        initial={false}
        animate={{ rotate: open ? 180 : 0 }}
        transition={shouldReduceMotion ? still : springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
    </button>
  );
};

const SubagentContent = ({ className, children, ref, ...props }: SubagentContentProps) => {
  const { open, id } = useSubagentContext();

  return (
    <CollapsePanel ref={ref} id={id} open={open}>
      <div
        data-slot="subagent-content"
        className={cn(
          'border-border ms-[26px] flex flex-col gap-2 border-s ps-3 pt-2 sm:ps-4',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const SubagentResult = ({
  className,
  label = 'Returned',
  children,
  ref,
  ...props
}: SubagentResultProps) => {
  const arrived = useArrival();
  return (
    <div
      ref={ref}
      data-slot="subagent-result"
      className={cn('flex origin-top-left flex-col gap-1.5', arrived && ARRIVE, className)}
      {...props}
    >
      <span className="text-muted-foreground font-mono text-[11px]">{label}</span>
      <div className="bg-well text-foreground rounded-md px-3 py-2 text-sm leading-relaxed inset-shadow-sm">
        {children}
      </div>
    </div>
  );
};

const Subagent = Object.assign(SubagentRoot, {
  Header: SubagentHeader,
  Content: SubagentContent,
  Result: SubagentResult,
});

export { Subagent };
export type {
  SubagentContentProps,
  SubagentHeaderProps,
  SubagentProps,
  SubagentResultProps,
  SubagentStatus,
  SubagentStatusLabels,
};
