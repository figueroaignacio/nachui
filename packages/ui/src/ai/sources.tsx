'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { BookIcon } from '../icons/book';
import { ChevronDownIcon } from '../icons/chevron-down';
import { cn } from '../lib/cn';
import { CollapsePanel } from '../lib/collapse-panel';
import { ARRIVE, useArrival } from '../lib/arrival';
import { springs, still } from '../lib/motion';
import { chain } from '../lib/slot';
import { useControllableState } from '../lib/use-controllable-state';

function sourceHost(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}

function googleFavicon(host: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
}

function countItems(children: React.ReactNode): number {
  let count = 0;
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === SourcesItem) {
      count += 1;
      return;
    }
    const nested = (child.props as { children?: React.ReactNode }).children;
    if (nested) count += countItems(nested);
  });
  return count;
}

interface SourcesContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  count: number;
  getFavicon: ((host: string) => string | null | undefined) | undefined;
}

const SourcesContext = React.createContext<SourcesContextValue | null>(null);

const useSourcesContext = (): SourcesContextValue => {
  const context = React.use(SourcesContext);
  if (!context) {
    throw new Error('Sources parts must be used within Sources');
  }
  return context;
};

interface SourcesProps extends React.ComponentProps<'div'> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  count?: number;
  getFavicon?: (host: string) => string | null | undefined;
}

interface SourcesTriggerProps extends React.ComponentProps<'button'> {
  label?: (count: number) => string;
}

type SourcesContentProps = React.ComponentProps<'div'>;

interface SourcesItemProps extends Omit<React.ComponentProps<'a'>, 'title'> {
  href: string;
  title: string;
  favicon?: string | null;
}

const defaultLabel = (count: number) => `Used ${count} ${count === 1 ? 'source' : 'sources'}`;

const SourcesRoot = ({
  className,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  count: explicitCount,
  getFavicon,
  children,
  ref,
  ...props
}: SourcesProps) => {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();
  const count = explicitCount ?? countItems(children);

  const value = React.useMemo<SourcesContextValue>(
    () => ({ open, setOpen, id, count, getFavicon }),
    [open, setOpen, id, count, getFavicon],
  );

  return (
    <SourcesContext value={value}>
      <div
        data-slot="sources"
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        className={cn('w-full', className)}
        {...props}
      >
        {children}
      </div>
    </SourcesContext>
  );
};

SourcesRoot.displayName = 'Sources';

const SourcesTrigger = ({
  className,
  label = defaultLabel,
  children,
  onClick,
  ref,
  ...props
}: SourcesTriggerProps) => {
  const { open, setOpen, id, count } = useSourcesContext();
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      data-slot="sources-trigger"
      ref={ref}
      type="button"
      id={`${id}-trigger`}
      aria-expanded={open}
      aria-controls={open ? `${id}-content` : undefined}
      onClick={chain(onClick, () => setOpen(!open))}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring -my-0.5 inline-flex min-h-6 items-center gap-2 rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:-my-2 pointer-coarse:min-h-9',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="flex shrink-0">
        <BookIcon size={14} />
      </span>
      <span className="min-w-0 truncate">{children ?? label(count)}</span>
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

const SourcesContent = ({ className, children, ref, ...props }: SourcesContentProps) => {
  const { open, id } = useSourcesContext();

  return (
    <CollapsePanel ref={ref} id={id} open={open}>
      <div
        data-slot="sources-content"
        className={cn('mt-2 flex flex-col gap-1', className)}
        {...props}
      >
        {children}
      </div>
    </CollapsePanel>
  );
};

const SourcesItem = ({
  className,
  href,
  title,
  favicon,
  children,
  ref,
  ...props
}: SourcesItemProps) => {
  const context = React.use(SourcesContext);
  const host = sourceHost(href);
  const faviconSrc = favicon === undefined ? (context?.getFavicon?.(host) ?? null) : favicon;

  const arrived = useArrival();
  return (
    <a
      data-slot="sources-item"
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group/source text-muted-foreground hover:text-foreground hover:bg-hover focus-visible:ring-ring flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
        arrived && ARRIVE,
        className,
      )}
      {...props}
    >
      {faviconSrc ? (
        <img
          src={faviconSrc}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          className="size-4 shrink-0 rounded-sm"
        />
      ) : (
        <span aria-hidden="true" className="bg-border size-4 shrink-0 rounded-sm" />
      )}
      <span className="text-foreground/90 group-hover/source:text-foreground min-w-0 flex-1 truncate">
        {children ?? title}
      </span>
      <span className="shrink-0 font-mono text-[11px]">{host}</span>
    </a>
  );
};

const Sources = Object.assign(SourcesRoot, {
  Trigger: SourcesTrigger,
  Content: SourcesContent,
  Item: SourcesItem,
});

export { googleFavicon, Sources, sourceHost };
export type { SourcesContentProps, SourcesItemProps, SourcesProps, SourcesTriggerProps };
