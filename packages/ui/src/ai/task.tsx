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

type TaskStatus = RunStatus;

type TaskStatusLabels = Record<TaskStatus, string>;

interface TaskContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
}

const TaskContext = React.createContext<TaskContextValue | null>(null);

const useTaskContext = (): TaskContextValue => {
  const context = React.use(TaskContext);
  if (!context) {
    throw new Error('Task parts must be used within Task');
  }
  return context;
};

interface TaskProps extends React.ComponentProps<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface TaskTriggerProps extends React.ComponentProps<'button'> {
  title: string;
  status?: TaskStatus | LegacyRunStatus;
  statusLabels?: Partial<TaskStatusLabels & Record<LegacyRunStatus, string>>;
}

type TaskContentProps = React.ComponentProps<'div'>;
type TaskItemProps = React.ComponentProps<'div'>;
type TaskFileProps = React.ComponentProps<'span'>;

const STATUS_ICON: Record<TaskStatus, React.ComponentType<IconProps>> = {
  pending: DotIcon,
  running: LoaderIcon,
  complete: CheckIcon,
  error: AlertCircleIcon,
};

const TaskRoot = ({
  className,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
  ref,
  ...props
}: TaskProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  const value = React.useMemo<TaskContextValue>(() => ({ open, setOpen, id }), [open, setOpen, id]);

  return (
    <TaskContext value={value}>
      <div
        data-slot="task"
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        className={cn('w-full', className)}
        {...props}
      >
        {children}
      </div>
    </TaskContext>
  );
};

TaskRoot.displayName = 'Task';

const TaskTrigger = ({
  className,
  title,
  status: statusProp = 'complete',
  statusLabels,
  children,
  onClick,
  ref,
  ...props
}: TaskTriggerProps) => {
  const status = resolveStatus<TaskStatus>(statusProp);
  const { open, setOpen, id } = useTaskContext();
  const shouldReduceMotion = useReducedMotion();
  const StatusIcon = STATUS_ICON[status];
  const statusChanged = useChanged(status);
  const statusLabel = statusLabels?.[status] ?? statusLabels?.[statusProp] ?? RUN_LABELS[status];

  return (
    <button
      data-slot="task-trigger"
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
      <span
        key={status}
        aria-hidden="true"
        className={cn(
          'flex shrink-0',
          RUN_TONES[status],
          status === 'running' ? 'motion-safe:animate-spin' : statusChanged && STATUS_IN,
        )}
      >
        <StatusIcon size={14} />
      </span>
      <span className="min-w-0 truncate text-start">
        {children ?? title}
        <span className="sr-only">{`, ${statusLabel}`}</span>
      </span>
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

const TaskContent = ({ className, children, ref, ...props }: TaskContentProps) => {
  const { open, id } = useTaskContext();

  return (
    <CollapsePanel ref={ref} id={id} open={open}>
      <div
        data-slot="task-content"
        className={cn(
          'border-border text-muted-foreground ms-[6px] mt-2 flex flex-col gap-2 border-s ps-4 pt-1 pb-1 text-sm',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const TaskItem = ({ className, ref, ...props }: TaskItemProps) => {
  const arrived = useArrival();
  return (
    <div
      data-slot="task-item"
      ref={ref}
      className={cn(
        'flex origin-left flex-wrap items-center gap-1.5 leading-relaxed',
        arrived && ARRIVE,
        className,
      )}
      {...props}
    />
  );
};

const TaskFile = ({ className, ref, ...props }: TaskFileProps) => {
  return (
    <span
      data-slot="task-file"
      ref={ref}
      className={cn(
        'bg-secondary text-foreground inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-xs shadow-xs [&>svg]:size-3 [&>svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
};

const Task = Object.assign(TaskRoot, {
  Trigger: TaskTrigger,
  Content: TaskContent,
  Item: TaskItem,
  File: TaskFile,
});

export { Task };
export type {
  TaskContentProps,
  TaskFileProps,
  TaskItemProps,
  TaskProps,
  TaskStatus,
  TaskStatusLabels,
  TaskTriggerProps,
};
