'use client';

import * as React from 'react';
import { cn } from '../lib/cn';
import { Shimmer } from './shimmer';

interface ResponseContextValue {
  isStreaming: boolean;
}

const ResponseContext = React.createContext<ResponseContextValue>({ isStreaming: false });

interface ResponseProps extends React.ComponentProps<'div'> {
  isStreaming?: boolean;
}

type ResponseContentProps = React.ComponentProps<'div'>;
type ResponseCaretProps = React.ComponentProps<'span'>;

interface ResponseSkeletonProps extends React.ComponentProps<'div'> {
  lines?: string[];
}

const PROSE_CHILDREN =
  '[&>p]:mb-3 [&>p:last-child]:mb-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&>:has(+[data-response-caret])]:mb-0';

const PROSE =
  'text-foreground text-sm leading-relaxed ' +
  PROSE_CHILDREN +
  ' ' +
  '[&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:text-base [&_h1]:font-semibold [&_h1]:tracking-tight ' +
  '[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-[15px] [&_h2]:font-semibold [&_h2]:tracking-tight ' +
  '[&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-sm [&_h3]:font-medium ' +
  '[&_ul]:mb-3 [&_ul]:ms-5 [&_ul]:list-disc [&_ul]:space-y-1 ' +
  '[&_ol]:mb-3 [&_ol]:ms-5 [&_ol]:list-decimal [&_ol]:space-y-1 ' +
  '[&_a]:underline [&_a]:underline-offset-4 ' +
  '[&_strong]:font-semibold ' +
  '[&_blockquote]:border-border [&_blockquote]:text-muted-foreground [&_blockquote]:mb-3 [&_blockquote]:border-s-2 [&_blockquote]:ps-3 ' +
  '[&_:not(pre)>code]:bg-secondary [&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em]';

const STREAMING_FALLBACK =
  '[&>:is(p,h1,h2,h3,h4,h5,h6,ul,ol,pre,blockquote)+[data-response-caret]]:hidden ' +
  '[&>[data-slot=response-content]:has(>:is(p,h1,h2,h3,h4,h5,h6,ul,ol,pre,blockquote):last-child)+[data-response-caret]]:hidden';

const ResponseRoot = ({
  className,
  isStreaming = false,
  children,
  ref,
  ...props
}: ResponseProps) => {
  const value = React.useMemo<ResponseContextValue>(() => ({ isStreaming }), [isStreaming]);

  return (
    <ResponseContext value={value}>
      <div
        data-slot="response"
        ref={ref}
        data-streaming={isStreaming ? '' : undefined}
        aria-busy={isStreaming || undefined}
        className={cn(
          'w-full min-w-0',
          PROSE,
          isStreaming && 'streaming-caret',
          isStreaming && STREAMING_FALLBACK,
          className,
        )}
        {...props}
      >
        {children}
        {isStreaming ? <ResponseCaret /> : null}
      </div>
    </ResponseContext>
  );
};

ResponseRoot.displayName = 'Response';

const ResponseContent = ({ className, ref, ...props }: ResponseContentProps) => {
  return (
    <div
      data-slot="response-content"
      ref={ref}
      className={cn('contents', PROSE_CHILDREN, className)}
      {...props}
    />
  );
};

const ResponseCaret = ({ className, ref, ...props }: ResponseCaretProps) => {
  return (
    <span
      data-slot="response-caret"
      ref={ref}
      aria-hidden="true"
      data-response-caret
      className={cn(
        'bg-foreground ms-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] rounded-full align-baseline motion-safe:animate-pulse',
        className,
      )}
      {...props}
    />
  );
};

const SKELETON_LINES = ['Writing an answer…'];

const ResponseSkeleton = ({
  className,
  lines = SKELETON_LINES,
  ref,
  ...props
}: ResponseSkeletonProps) => {
  return (
    <div
      data-slot="response-skeleton"
      ref={ref}
      role="status"
      data-response-skeleton
      className={cn('flex w-full flex-col gap-1.5 text-sm', className)}
      {...props}
    >
      {lines.map((line, index) => (
        <Shimmer key={index} duration={2 + index * 0.4}>
          {line}
        </Shimmer>
      ))}
    </div>
  );
};

const Response = Object.assign(ResponseRoot, {
  Content: ResponseContent,
  Caret: ResponseCaret,
  Skeleton: ResponseSkeleton,
});

export { Response };
export type { ResponseCaretProps, ResponseContentProps, ResponseProps, ResponseSkeletonProps };
