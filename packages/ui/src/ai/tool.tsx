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

function WrenchIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M9.6 11.9L5.3 16.3A1.8 1.8 0 0 0 7.7 18.7L12.1 14.4A5.5 5.5 0 0 0 19.5 7.3L17 9.9A2 2 0 0 1 14.1 7L16.7 4.5A5.5 5.5 0 0 0 9.6 11.9Z" />
    </svg>
  );
}

function ShieldIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M5 7.6a1.5 1.5 0 0 1 1-1.4l5.2-2.4a2 2 0 0 1 1.6 0l5.2 2.4a1.5 1.5 0 0 1 1 1.4V12c0 4.3-3.2 7.3-6.4 8.4a2 2 0 0 1-1.2 0C8.2 19.3 5 16.3 5 12Z" />
      <path d="M12 9v3.5" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function BanIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M6.3 6.3l11.4 11.4" />
    </svg>
  );
}

type ToolStatus = RunStatus | 'awaiting-approval' | 'denied';

type ToolStatusLabels = Record<ToolStatus, string>;

const DEFAULT_STATUS_LABELS: ToolStatusLabels = {
  ...RUN_LABELS,
  'awaiting-approval': 'Needs approval',
  denied: 'Denied',
};

const STATUS_ICON: Record<ToolStatus, React.ComponentType<IconProps>> = {
  pending: DotIcon,
  'awaiting-approval': ShieldIcon,
  running: LoaderIcon,
  complete: CheckIcon,
  error: AlertCircleIcon,
  denied: BanIcon,
};

const STATUS_TONE: Record<ToolStatus, string> = {
  ...RUN_TONES,
  'awaiting-approval': 'text-warning-text',
  denied: 'text-muted-foreground',
};

interface ToolContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  status: ToolStatus;
  id: string;
}

const ToolContext = React.createContext<ToolContextValue | null>(null);

const useToolContext = (): ToolContextValue => {
  const context = React.use(ToolContext);
  if (!context) {
    throw new Error('Tool parts must be used within Tool');
  }
  return context;
};

interface ToolProps extends React.ComponentProps<'div'> {
  status?: ToolStatus;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ToolHeaderProps extends React.ComponentProps<'button'> {
  name: string;
  description?: string;
  statusLabels?: Partial<ToolStatusLabels>;
}

type ToolContentProps = React.ComponentProps<'div'>;

interface ToolInputProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  label?: string;
  value?: unknown;
  children?: React.ReactNode;
}

interface ToolOutputProps extends ToolInputProps {
  error?: boolean;
}

function formatValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === undefined) return '';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

const ToolRoot = ({
  className,
  status = 'complete',
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
  ref,
  ...props
}: ToolProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();
  const previousStatus = React.useRef<ToolStatus | undefined>(undefined);

  React.useEffect(() => {
    if (status === 'awaiting-approval' && previousStatus.current !== status) setOpen(true);
    previousStatus.current = status;
  }, [status, setOpen]);

  const value = React.useMemo<ToolContextValue>(
    () => ({ open, setOpen, status, id }),
    [open, setOpen, status, id],
  );

  const arrived = useArrival();
  return (
    <ToolContext value={value}>
      <div
        data-slot="tool"
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        data-status={status}
        className={cn(
          'bg-card text-card-foreground data-[status=awaiting-approval]:ring-warning-border w-full overflow-hidden rounded-lg shadow-sm data-[status=awaiting-approval]:ring-2',
          arrived && ARRIVE,
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </ToolContext>
  );
};

ToolRoot.displayName = 'Tool';

const ToolHeader = ({
  className,
  name,
  description,
  statusLabels,
  onClick,
  ref,
  ...props
}: ToolHeaderProps) => {
  const { open, setOpen, status, id } = useToolContext();
  const shouldReduceMotion = useReducedMotion();
  const StatusIcon = STATUS_ICON[status];
  const statusChanged = useChanged(status);
  const statusLabel = statusLabels?.[status] ?? DEFAULT_STATUS_LABELS[status];

  return (
    <button
      data-slot="tool-header"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'bg-well/60 text-foreground hover:bg-hover-layer focus-visible:ring-ring flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="text-muted-foreground flex shrink-0">
        <WrenchIcon size={14} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            'truncate font-mono text-xs',
            status === 'denied' && 'text-muted-foreground line-through',
          )}
        >
          {name}
        </span>
        {description ? (
          <span className="text-muted-foreground truncate text-xs">{description}</span>
        ) : null}
      </span>
      <span className={cn('flex shrink-0 items-center gap-1.5 text-xs', STATUS_TONE[status])}>
        <span
          key={status}
          aria-hidden="true"
          className={cn(
            'flex shrink-0',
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

const ToolContent = ({ className, children, ref, ...props }: ToolContentProps) => {
  const { open, id } = useToolContext();

  return (
    <CollapsePanel ref={ref} id={id} open={open}>
      <div
        data-slot="tool-content"
        className={cn(
          'border-border flex flex-col gap-3 border-t px-3 py-3 [&_[data-slot=confirmation]]:rounded-md',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const ToolBlock = ({
  className,
  label,
  value,
  children,
  error = false,
  ref,
  ...props
}: ToolOutputProps) => {
  const body = children ?? formatValue(value);

  return (
    <div
      data-slot="tool-block"
      ref={ref}
      data-error={error ? '' : undefined}
      className={cn('flex flex-col gap-1.5', className)}
      {...props}
    >
      <span
        className={cn(
          'font-mono text-[11px]',
          error ? 'text-destructive-text' : 'text-muted-foreground',
        )}
      >
        {label}
      </span>
      {typeof body === 'string' ? (
        <pre
          className={cn(
            'overflow-x-auto rounded-md px-3 py-2 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap',
            error
              ? 'bg-destructive-surface text-destructive-text'
              : 'bg-well text-foreground inset-shadow-sm',
          )}
        >
          {body}
        </pre>
      ) : (
        <div
          className={cn(
            'rounded-md px-3 py-2 text-sm',
            error
              ? 'bg-destructive-surface text-destructive-text'
              : 'bg-well text-foreground inset-shadow-sm',
          )}
        >
          {body}
        </div>
      )}
    </div>
  );
};

const ToolInput = ({ label = 'Input', ref, ...props }: ToolInputProps) => {
  return <ToolBlock ref={ref} label={label} {...props} />;
};

const ToolOutput = ({ label = 'Output', ref, ...props }: ToolOutputProps) => {
  return <ToolBlock ref={ref} label={label} {...props} />;
};

const Tool = Object.assign(ToolRoot, {
  Header: ToolHeader,
  Content: ToolContent,
  Input: ToolInput,
  Output: ToolOutput,
});

export { Tool };
export type {
  ToolContentProps,
  ToolHeaderProps,
  ToolInputProps,
  ToolOutputProps,
  ToolProps,
  ToolStatus,
  ToolStatusLabels,
};
