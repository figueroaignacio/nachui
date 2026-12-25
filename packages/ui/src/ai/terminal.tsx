'use client';

import * as React from 'react';
import { CheckIcon } from '../icons/check';
import { CopyIcon } from '../icons/copy';
import { LoaderIcon } from '../icons/loader';
import { cn } from '../lib/cn';
import { chain } from '../lib/slot';
import { useCopy } from '../lib/use-copy';
import type { RunStatus } from '../lib/status';
import { splitLines } from '../lib/text';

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

function PromptIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 7l5 5-5 5" />
      <path d="M13 17h6" />
    </Svg>
  );
}

const STICK_THRESHOLD = 24;

type TerminalStatus = Exclude<RunStatus, 'pending'>;

interface TerminalContextValue {
  command?: string;
  output: string;
  lines: string[];
  status: TerminalStatus;
  exitCode?: number;
  duration?: React.ReactNode;
}

const TerminalContext = React.createContext<TerminalContextValue | null>(null);

const useTerminalContext = (): TerminalContextValue => {
  const context = React.use(TerminalContext);
  if (!context) {
    throw new Error('Terminal parts must be used within Terminal');
  }
  return context;
};

interface TerminalProps extends React.ComponentProps<'div'> {
  command?: string;
  output?: string;
  status?: TerminalStatus;
  exitCode?: number;
  duration?: React.ReactNode;
}

interface TerminalHeaderProps extends React.ComponentProps<'div'> {
  runningLabel?: string;
  failedLabel?: string;
  exitLabel?: (code: number) => string;
}

interface TerminalContentProps extends React.ComponentProps<'pre'> {
  label?: string;
  renderLine?: (line: string, index: number) => React.ReactNode;
  finishedLabel?: (exitCode: number | undefined) => string;
}

interface TerminalCopyButtonProps extends React.ComponentProps<'button'> {
  copyLabel?: string;
  copiedLabel?: string;
  failedLabel?: string;
  onCopied?: (output: string) => void;
}

const TerminalRoot = ({
  className,
  command,
  output = '',
  status = 'complete',
  exitCode,
  duration,
  children,
  ref,
  ...props
}: TerminalProps) => {
  const lines = React.useMemo(() => (output === '' ? [] : splitLines(output)), [output]);

  const value = React.useMemo<TerminalContextValue>(
    () => ({ command, output, lines, status, exitCode, duration }),
    [command, output, lines, status, exitCode, duration],
  );

  const failed =
    status === 'error' || (status === 'complete' && typeof exitCode === 'number' && exitCode !== 0);

  return (
    <TerminalContext value={value}>
      <div
        ref={ref}
        data-slot="terminal"
        data-status={status}
        data-failed={failed ? '' : undefined}
        className={cn(
          'bg-code text-foreground w-full min-w-0 overflow-hidden rounded-lg inset-shadow-sm',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </TerminalContext>
  );
};

TerminalRoot.displayName = 'Terminal';

const TerminalHeader = ({
  className,
  runningLabel = 'Running',
  failedLabel = 'Failed',
  exitLabel = (code) => `exit ${code}`,
  children,
  ref,
  ...props
}: TerminalHeaderProps) => {
  const { command, status, exitCode, duration } = useTerminalContext();
  const failed = status === 'error' || (typeof exitCode === 'number' && exitCode !== 0);

  return (
    <div
      ref={ref}
      data-slot="terminal-header"
      className={cn(
        'bg-card/40 border-border text-muted-strong flex min-h-10 items-center gap-2 border-b ps-3 pe-1.5 font-mono text-xs',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="text-muted-foreground flex shrink-0">
        <PromptIcon size={14} />
      </span>
      <span className="text-foreground min-w-0 flex-1 truncate" title={command}>
        {command}
      </span>
      {status === 'running' ? (
        <span className="text-muted-foreground flex shrink-0 items-center gap-1.5">
          <span aria-hidden="true" className="flex motion-safe:animate-spin">
            <LoaderIcon size={12} />
          </span>
          {runningLabel}
        </span>
      ) : typeof exitCode === 'number' ? (
        <span
          data-slot="terminal-exit-code"
          className={cn('shrink-0', failed ? 'text-destructive-text' : 'text-success-text')}
        >
          {exitLabel(exitCode)}
        </span>
      ) : failed ? (
        <span className="text-destructive-text shrink-0">{failedLabel}</span>
      ) : null}
      {duration ? (
        <span className="text-muted-foreground shrink-0 tabular-nums">{duration}</span>
      ) : null}
      {children}
    </div>
  );
};

const TerminalContent = ({
  className,
  label,
  renderLine,
  finishedLabel = (code) =>
    typeof code === 'number' ? `Command finished with exit code ${code}` : 'Command finished',
  tabIndex,
  onScroll,
  ref,
  ...props
}: TerminalContentProps) => {
  const { command, lines, status, exitCode } = useTerminalContext();
  const innerRef = React.useRef<HTMLPreElement>(null);
  const stuck = React.useRef(true);
  const [previousStatus, setPreviousStatus] = React.useState(status);
  const [finished, setFinished] = React.useState(false);

  if (status !== previousStatus) {
    setPreviousStatus(status);
    setFinished(previousStatus === 'running');
  }

  React.useImperativeHandle(ref, () => innerRef.current as HTMLPreElement, []);

  React.useLayoutEffect(() => {
    const node = innerRef.current;
    if (!node || !stuck.current) return;
    node.scrollTop = node.scrollHeight;
  }, [lines]);

  React.useEffect(() => {
    const node = innerRef.current;
    const content = node?.firstElementChild;
    if (!node || !content || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (stuck.current) node.scrollTop = node.scrollHeight;
    });
    observer.observe(node);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <pre
        ref={innerRef}
        role="region"
        tabIndex={tabIndex ?? 0}
        aria-label={label ?? (command ? `Output of ${command}` : 'Output')}
        aria-busy={status === 'running' || undefined}
        data-slot="terminal-content"
        onScroll={(event) => {
          const node = event.currentTarget;
          stuck.current = node.scrollHeight - node.scrollTop - node.clientHeight < STICK_THRESHOLD;
          onScroll?.(event);
        }}
        className={cn(
          'focus-visible:ring-ring m-0 max-h-80 overflow-auto scroll-auto px-3 py-2.5 font-mono text-xs leading-relaxed focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
          className,
        )}
        {...props}
      >
        <code className="block min-w-max">
          {lines.map((line, index) => (
            <span key={index} data-line className="block whitespace-pre">
              {renderLine ? renderLine(line, index) : line || ' '}
            </span>
          ))}
          {status === 'running' ? (
            <span
              aria-hidden="true"
              data-slot="terminal-cursor"
              className="bg-foreground/70 inline-block h-3.5 w-1.5 translate-y-0.5 motion-safe:animate-pulse"
            />
          ) : null}
        </code>
      </pre>
      <span role="status" className="sr-only">
        {finished ? finishedLabel(exitCode) : ''}
      </span>
    </>
  );
};

const TerminalCopyButton = ({
  className,
  copyLabel = 'Copy output',
  copiedLabel = 'Copied',
  failedLabel = "Couldn't copy",
  onCopied,
  onClick,
  ref,
  ...props
}: TerminalCopyButtonProps) => {
  const { output } = useTerminalContext();
  const { state, copy } = useCopy({ onCopied });
  const copied = state === 'copied';
  const label = copied ? copiedLabel : copyLabel;

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        data-slot="terminal-copy-button"
        data-copied={copied ? '' : undefined}
        onClick={chain(onClick, () => copy(output))}
        className={cn(
          'text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring data-[copied]:text-success-text inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:size-9',
          className,
        )}
        {...props}
      >
        {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      </button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : state === 'failed' ? failedLabel : ''}
      </span>
    </>
  );
};

const Terminal = Object.assign(TerminalRoot, {
  Header: TerminalHeader,
  Content: TerminalContent,
  CopyButton: TerminalCopyButton,
});

export { Terminal };
export type {
  TerminalContentProps,
  TerminalCopyButtonProps,
  TerminalHeaderProps,
  TerminalProps,
  TerminalStatus,
};
