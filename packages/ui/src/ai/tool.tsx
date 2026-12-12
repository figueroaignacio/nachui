'use client';

import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import * as React from 'react';
import { AlertCircleIcon } from '../icons/alert-circle';
import { CheckIcon } from '../icons/check';
import { ChevronDownIcon } from '../icons/chevron-down';
import { LoaderIcon } from '../icons/loader';
import { cn } from '../lib/cn';
import {
  ARRIVE,
  AUTO_HEIGHT,
  Arrivals,
  STATUS_IN,
  useArrival,
  useAutoHeight,
  useChanged,
} from '../lib/arrival';
import { collapse, springs, still } from '../lib/motion';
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

function DotIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="4" />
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

const INSTANT_COLLAPSE: Variants = {
  closed: { height: 0, opacity: 0, transition: still },
  open: { height: 'auto', opacity: 1, transition: still },
};

type ToolStatus = 'pending' | 'awaiting-approval' | 'running' | 'complete' | 'error' | 'denied';

type ToolStatusLabels = Record<ToolStatus, string>;

const DEFAULT_STATUS_LABELS: ToolStatusLabels = {
  pending: 'Pending',
  'awaiting-approval': 'Waiting for approval',
  running: 'Running',
  complete: 'Completed',
  error: 'Failed',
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
  pending: 'text-muted-foreground',
  'awaiting-approval': 'text-warning-text',
  running: 'text-foreground',
  complete: 'text-success-text',
  error: 'text-destructive-text',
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
    throw new Error('Tool components must be used within Tool');
  }
  return context;
};

interface ToolProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: ToolStatus;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ToolHeaderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  name: string;
  description?: string;
  statusLabels?: Partial<ToolStatusLabels>;
}

type ToolContentProps = React.HTMLAttributes<HTMLDivElement>;

interface ToolInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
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
}: ToolProps & { ref?: React.Ref<HTMLDivElement> }) => {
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
}: ToolHeaderProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const { open, setOpen, status, id } = useToolContext();
  const shouldReduceMotion = useReducedMotion();
  const StatusIcon = STATUS_ICON[status];
  const statusChanged = useChanged(status);
  const statusLabel = statusLabels?.[status] ?? DEFAULT_STATUS_LABELS[status];

  return (
    <button
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={(event) => {
        setOpen(!open);
        onClick?.(event);
      }}
      className={cn(
        'text-foreground hover:bg-muted/60 focus-visible:ring-ring flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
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
        animate={shouldReduceMotion ? undefined : { rotate: open ? 180 : 0 }}
        transition={springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
    </button>
  );
};

ToolHeader.displayName = 'ToolHeader';

const ToolContent = ({
  className,
  children,
  ref,
  ...props
}: ToolContentProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { open, id } = useToolContext();
  const shouldReduceMotion = useReducedMotion();

  const [growRef, growStyle] = useAutoHeight();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          ref={ref}
          id={`${id}-content`}
          role="region"
          aria-labelledby={`${id}-trigger`}
          variants={shouldReduceMotion ? INSTANT_COLLAPSE : collapse}
          initial="closed"
          animate="open"
          exit="closed"
          className="overflow-hidden"
        >
          <div style={growStyle} className={AUTO_HEIGHT}>
            <div ref={growRef} className="flow-root">
              <Arrivals>
                <div
                  className={cn(
                    'border-border flex flex-col gap-3 border-t px-3 py-3 [&_[data-slot=confirmation]]:rounded-md',
                    className,
                  )}
                  {...props}
                >
                  {children}
                </div>
              </Arrivals>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

ToolContent.displayName = 'ToolContent';

const ToolBlock = ({
  className,
  label,
  value,
  children,
  error = false,
  ref,
  ...props
}: ToolOutputProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const body = children ?? formatValue(value);

  return (
    <div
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

const ToolInput = ({
  label = 'Input',
  ref,
  ...props
}: ToolInputProps & { ref?: React.Ref<HTMLDivElement> }) => {
  return <ToolBlock ref={ref} label={label} {...props} />;
};

ToolInput.displayName = 'ToolInput';

const ToolOutput = ({
  label = 'Output',
  ref,
  ...props
}: ToolOutputProps & { ref?: React.Ref<HTMLDivElement> }) => {
  return <ToolBlock ref={ref} label={label} {...props} />;
};

ToolOutput.displayName = 'ToolOutput';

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
