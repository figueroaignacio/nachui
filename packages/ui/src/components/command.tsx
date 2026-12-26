'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { cn } from '../lib/cn';
import { useCopy } from '../lib/use-copy';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function CheckCircleIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <path d="M8.8 12.3l2.1 2.1 4.3-4.4" />
    </svg>
  );
}

function CopyIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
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
      <rect x="8" y="8" width="12" height="12" rx="3" />
      <path d="M16 8V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h1" />
    </svg>
  );
}

const ICON_VARIANTS = {
  initial: { opacity: 0, scale: 0.6, rotate: -10 },
  animate: { opacity: 1, scale: 1, rotate: 0 },
  exit: { opacity: 0, scale: 0.6, rotate: 10 },
} as const;

const ICON_TRANSITION = { duration: 0.18, ease: 'easeOut' } as const;
const REDUCED_MOTION_PROPS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12 },
} as const;

export interface CommandLabels {
  copy: string;
  copyHint: string;
  copied: string;
  failed: string;
}

const DEFAULT_LABELS: CommandLabels = {
  copy: 'Copy command',
  copyHint: 'Copy to clipboard',
  copied: 'Copied',
  failed: "Couldn't copy",
};

export interface CommandProps extends React.ComponentProps<'div'> {
  command: string;
  prefix?: string;
  resetDelay?: number;
  onCopied?: () => void;
  labels?: Partial<CommandLabels>;
}

export const Command = ({
  command,
  prefix = '$',
  resetDelay = 2000,
  onCopied,
  labels: labelOverrides,
  className,
  ref,
  ...props
}: CommandProps) => {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const { state, copy } = useCopy({ onCopied: () => onCopied?.(), resetAfter: resetDelay });
  const copied = state === 'copied';
  const shouldReduceMotion = useReducedMotion();
  const codeRef = React.useRef<HTMLElement>(null);
  const [scrollable, setScrollable] = React.useState(false);

  React.useEffect(() => {
    const code = codeRef.current;
    if (!code || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setScrollable(code.scrollWidth > code.clientWidth));
    observer.observe(code);
    return () => observer.disconnect();
  }, [command]);

  const handleCopy = () => {
    if (!copied) void copy(command);
  };

  return (
    <div
      data-slot="command"
      ref={ref}
      className={cn(
        'text-foreground bg-muted/30 flex w-full items-center gap-3 rounded-md px-4 py-2.5 font-mono text-sm',
        className,
      )}
      {...props}
    >
      <span className="text-muted-foreground shrink-0 select-none" aria-hidden="true">
        {prefix}
      </span>

      <code
        ref={codeRef}
        {...(scrollable && { tabIndex: 0 })}
        className="focus-visible:ring-ring min-w-0 flex-1 overflow-x-auto rounded-sm text-sm whitespace-nowrap select-all focus-visible:ring-2 focus-visible:outline-none"
      >
        {command}
      </code>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={labels.copy}
        title={copied ? labels.copied : labels.copyHint}
        className={cn(
          'text-muted-foreground hover:text-foreground -m-1.5 shrink-0 rounded p-2 transition-colors',
          'focus-visible:ring-ring ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
          copied && 'text-success hover:text-success',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="check"
              initial={shouldReduceMotion ? REDUCED_MOTION_PROPS.initial : ICON_VARIANTS.initial}
              animate={shouldReduceMotion ? REDUCED_MOTION_PROPS.animate : ICON_VARIANTS.animate}
              exit={shouldReduceMotion ? REDUCED_MOTION_PROPS.exit : ICON_VARIANTS.exit}
              transition={shouldReduceMotion ? REDUCED_MOTION_PROPS.transition : ICON_TRANSITION}
              className="flex"
              aria-hidden="true"
            >
              <CheckCircleIcon size={16} className="size-4" />
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={shouldReduceMotion ? REDUCED_MOTION_PROPS.initial : ICON_VARIANTS.initial}
              animate={shouldReduceMotion ? REDUCED_MOTION_PROPS.animate : ICON_VARIANTS.animate}
              exit={shouldReduceMotion ? REDUCED_MOTION_PROPS.exit : ICON_VARIANTS.exit}
              transition={shouldReduceMotion ? REDUCED_MOTION_PROPS.transition : ICON_TRANSITION}
              className="flex"
              aria-hidden="true"
            >
              <CopyIcon size={16} className="size-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? labels.copied : state === 'failed' ? labels.failed : ''}
      </span>
    </div>
  );
};
