'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { CheckIcon } from '../icons/check';
import { ChevronDownIcon } from '../icons/chevron-down';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { ARRIVE, Roll, useArrival } from '../lib/arrival';
import { springs, still } from '../lib/motion';
import { chain } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

interface QueueSectionContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
}

const QueueSectionContext = React.createContext<QueueSectionContextValue | null>(null);

const useQueueSectionContext = (): QueueSectionContextValue => {
  const context = React.use(QueueSectionContext);
  if (!context) {
    throw new Error('Queue.SectionTrigger and Queue.List must be used within Queue.Section');
  }
  return context;
};

type QueueProps = React.ComponentProps<'div'>;

interface QueueSectionProps extends React.ComponentProps<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface QueueSectionTriggerProps extends React.ComponentProps<'button'> {
  count?: number;
}

type QueueListProps = React.ComponentProps<'ul'>;

interface QueueItemProps extends React.ComponentProps<'li'> {
  done?: boolean;
  description?: React.ReactNode;
  doneLabel?: string;
  actions?: React.ReactNode;
}

interface QueueItemActionProps extends React.ComponentProps<'button'> {
  label: string;
}

const QueueRoot = ({ className, children, ref, ...props }: QueueProps) => {
  return (
    <div
      ref={ref}
      data-slot="queue"
      className={cn(
        'bg-card text-card-foreground divide-border w-full divide-y overflow-hidden rounded-lg shadow-sm',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

QueueRoot.displayName = 'Queue';

const QueueSection = ({
  className,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
  ref,
  ...props
}: QueueSectionProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  const value = React.useMemo<QueueSectionContextValue>(
    () => ({ open, setOpen, id }),
    [open, setOpen, id],
  );

  return (
    <QueueSectionContext value={value}>
      <div
        ref={ref}
        data-slot="queue-section"
        data-state={open ? 'open' : 'closed'}
        className={cn('flex flex-col', className)}
        {...props}
      >
        {children}
      </div>
    </QueueSectionContext>
  );
};

const QueueSectionTrigger = ({
  className,
  count,
  children,
  onClick,
  ref,
  ...props
}: QueueSectionTriggerProps) => {
  const { open, setOpen, id } = useQueueSectionContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      data-slot="queue-section-trigger"
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center gap-2 px-3 py-2 text-start font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        className,
      )}
      {...props}
    >
      <motion.span
        aria-hidden="true"
        className="flex shrink-0"
        initial={false}
        animate={{ rotate: open ? 0 : -90 }}
        transition={shouldReduceMotion ? still : springs.snappy}
      >
        <ChevronDownIcon size={14} />
      </motion.span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {typeof count === 'number' ? (
        <span className="bg-muted text-muted-strong shrink-0 rounded-sm px-1.5 tabular-nums">
          <Roll value={count} />
        </span>
      ) : null}
    </button>
  );
};

const QueueList = ({ className, children, ref, ...props }: QueueListProps) => {
  const { open, id } = useQueueSectionContext();

  return (
    <CollapsePanel id={id} open={open}>
      <ul
        ref={ref}
        data-slot="queue-list"
        className={cn('flex flex-col px-1.5 pb-1.5', className)}
        {...props}
      >
        {children}
      </ul>
    </CollapsePanel>
  );
};

const QueueItem = ({
  className,
  done = false,
  description,
  doneLabel = 'Done',
  actions,
  children,
  ref,
  ...props
}: QueueItemProps) => {
  const arrived = useArrival();
  return (
    <li
      ref={ref}
      data-slot="queue-item"
      data-state={done ? 'done' : 'queued'}
      className={cn(
        'group/queue-item hover:bg-hover relative flex origin-left items-start gap-2.5 rounded-md px-1.5 py-1.5 text-sm transition-colors',
        arrived && ARRIVE,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full',
          done && 'bg-success-text text-background',
        )}
      >
        {done ? <CheckIcon size={10} strokeWidth={2.5} /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            'break-words',
            done
              ? 'text-muted-foreground decoration-border-interactive line-through'
              : 'text-foreground',
          )}
        >
          {children}
          {done ? <span className="sr-only">{`, ${doneLabel}`}</span> : null}
        </span>
        {description ? (
          <span className="text-muted-foreground text-xs leading-relaxed">{description}</span>
        ) : null}
      </span>
      {actions ? (
        <span
          data-slot="queue-item-actions"
          className="flex shrink-0 items-center gap-0.5 transition-opacity group-hover/queue-item:opacity-100 focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0"
        >
          {actions}
        </span>
      ) : null}
    </li>
  );
};

const QueueItemAction = ({ className, label, children, ref, ...props }: QueueItemActionProps) => {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      data-slot="queue-item-action"
      className={cn(
        'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring inline-flex size-6 items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 pointer-coarse:size-9 [&_svg]:size-3.5',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Queue = Object.assign(QueueRoot, {
  Section: QueueSection,
  SectionTrigger: QueueSectionTrigger,
  List: QueueList,
  Item: QueueItem,
  ItemAction: QueueItemAction,
});

export { Queue };
export type {
  QueueItemActionProps,
  QueueItemProps,
  QueueListProps,
  QueueProps,
  QueueSectionProps,
  QueueSectionTriggerProps,
};
