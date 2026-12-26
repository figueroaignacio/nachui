import * as React from 'react';
import { cn } from '../lib/cn';
import { ARRIVE, useArrival } from '../lib/arrival';

type MessageVariant = 'inset' | 'plain';

interface MessageProps extends React.ComponentProps<'div'> {
  variant?: MessageVariant;
  align?: 'start' | 'end';
}

type MessageAvatarProps = React.ComponentProps<'div'>;
type MessageContentProps = React.ComponentProps<'div'>;
type MessageHeaderProps = React.ComponentProps<'div'>;
type MessageFooterProps = React.ComponentProps<'div'>;
type MessageGroupProps = React.ComponentProps<'div'>;

const INSET = cn(
  'grid grid-rows-[auto_minmax(calc(var(--seated,0)*var(--seat)),auto)] [--seat:16px]',
  'has-[>[data-slot=message-avatar]_[data-slot=avatar][data-size=md]]:[--seat:20px] has-[>[data-slot=message-avatar]_[data-slot=avatar][data-size=lg]]:[--seat:24px]',
  'has-[>[data-slot=message-avatar]~[data-slot=message-content]>[data-slot=message-body]>[data-slot^=bubble]:last-child]:[--seated:1]',
);

const INSET_START =
  'grid-cols-[auto_minmax(0,1fr)] [--bite:48px] [--seat-x:50%] rtl:[--bite:calc(100%-48px)] rtl:[--seat-x:-50%]';

const INSET_END =
  'grid-cols-[minmax(0,1fr)_auto] [--bite:calc(100%-48px)] [--seat-x:-50%] rtl:[--bite:48px] rtl:[--seat-x:50%]';

const INSET_BUBBLE = cn(
  '[&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble]:last-child,&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble-group]:last-child>[data-slot=bubble]:last-child]:z-[-1]',
  '[&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble]:last-child,&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble-group]:last-child>[data-slot=bubble]:last-child]:ps-[calc(var(--seated,0)*(1-var(--mirror))*7px)]',
  '[&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble]:last-child,&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble-group]:last-child>[data-slot=bubble]:last-child]:pe-[calc(var(--seated,0)*var(--mirror)*7px)]',
  '[&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble]:last-child,&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble-group]:last-child>[data-slot=bubble]:last-child]:after:opacity-[calc(1-var(--seated,0))]',
  '[&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble]:last-child,&:has(>[data-slot=message-avatar])_[data-slot=message-body]>[data-slot=bubble-group]:last-child>[data-slot=bubble]:last-child]:[mask:radial-gradient(circle_at_var(--bite)_calc(100%-48px),transparent_calc(var(--seated,0)*(var(--seat)+3px)),black_calc(var(--seated,0)*(var(--seat)+3px)+0.5px))_-48px_-48px/calc(100%+96px)_calc(100%+96px)_no-repeat_border-box_no-clip]',
  '[&_[data-slot=bubble-reactions]]:mx-[calc(var(--seated,0)*20px)]',
);

const MessageRoot = ({
  className,
  variant = 'inset',
  align = 'start',
  ref,
  ...props
}: MessageProps) => {
  const inset = variant === 'inset';
  const arrived = useArrival();

  return (
    <div
      data-slot="message"
      ref={ref}
      data-align={align}
      data-variant={variant}
      className={cn(
        'group/message w-full',
        align === 'end' ? 'origin-bottom-right' : 'origin-bottom-left',
        inset
          ? [INSET, INSET_BUBBLE, align === 'end' ? INSET_END : INSET_START]
          : ['flex items-end gap-2', align === 'end' && 'flex-row-reverse'],
        arrived && ARRIVE,
        className,
      )}
      {...props}
    />
  );
};

MessageRoot.displayName = 'Message';

const MessageAvatar = ({ className, ref, ...props }: MessageAvatarProps) => {
  return (
    <div
      data-slot="message-avatar"
      ref={ref}
      className={cn(
        'shrink-0 self-end',
        'group-data-[variant=inset]/message:relative group-data-[variant=inset]/message:z-1 group-data-[variant=inset]/message:row-start-1 group-data-[variant=inset]/message:me-[calc((1-var(--seated,0))*8px)] group-data-[variant=inset]/message:[translate:calc(var(--seated,0)*var(--seat-x))_calc(var(--seated,0)*50%)]',
        'group-data-[variant=inset]/message:group-data-[align=end]/message:col-start-2 group-data-[variant=inset]/message:group-data-[align=end]/message:ms-[calc((1-var(--seated,0))*8px)] group-data-[variant=inset]/message:group-data-[align=end]/message:me-0',
        className,
      )}
      {...props}
    />
  );
};

const MessageFooter = ({ className, ref, ...props }: MessageFooterProps) => {
  return (
    <div
      data-slot="message-footer"
      ref={ref}
      className={cn(
        'text-muted-foreground flex items-center gap-1 px-1 text-[11px]',
        'group-data-[variant=inset]/message:ms-[calc(var(--seated,0)*(var(--seat)+2px))] group-data-[variant=inset]/message:mt-1',
        'group-data-[variant=inset]/message:group-data-[align=end]/message:ms-0 group-data-[variant=inset]/message:group-data-[align=end]/message:me-[calc(var(--seated,0)*(var(--seat)+2px))]',
        className,
      )}
      {...props}
    />
  );
};

const MessageContent = ({ className, children, ref, ...props }: MessageContentProps) => {
  const parts = React.Children.toArray(children);
  const last = parts.at(-1);
  const footer = React.isValidElement(last) && last.type === MessageFooter ? parts.pop() : null;

  return (
    <div
      data-slot="message-content"
      ref={ref}
      className={cn(
        'flex max-w-[75%] min-w-0 flex-col items-start gap-1',
        'group-data-[align=end]/message:items-end',
        'group-data-[variant=inset]/message:col-start-2 group-data-[variant=inset]/message:row-span-2 group-data-[variant=inset]/message:row-start-1 group-data-[variant=inset]/message:grid group-data-[variant=inset]/message:grid-rows-subgrid group-data-[variant=inset]/message:justify-items-start group-data-[variant=inset]/message:gap-y-0 group-data-[variant=inset]/message:justify-self-start',
        'group-data-[variant=inset]/message:group-data-[align=end]/message:col-start-1 group-data-[variant=inset]/message:group-data-[align=end]/message:justify-items-end group-data-[variant=inset]/message:group-data-[align=end]/message:justify-self-end',
        className,
      )}
      {...props}
    >
      <div
        data-slot="message-body"
        className={cn(
          'contents',
          'group-data-[variant=inset]/message:isolate group-data-[variant=inset]/message:flex group-data-[variant=inset]/message:max-w-full group-data-[variant=inset]/message:min-w-0 group-data-[variant=inset]/message:flex-col group-data-[variant=inset]/message:items-start group-data-[variant=inset]/message:gap-1 group-data-[variant=inset]/message:[--mirror:0]',
          'group-data-[variant=inset]/message:group-data-[align=end]/message:items-end group-data-[variant=inset]/message:group-data-[align=end]/message:[--mirror:1]',
        )}
      >
        {parts}
      </div>
      {footer}
    </div>
  );
};

const MessageHeader = ({ className, ref, ...props }: MessageHeaderProps) => {
  return (
    <div
      data-slot="message-header"
      ref={ref}
      className={cn('text-muted-foreground flex items-baseline gap-2 px-1 text-xs', className)}
      {...props}
    />
  );
};

const MessageGroup = ({ className, ref, ...props }: MessageGroupProps) => {
  return (
    <div
      data-slot="message-group"
      ref={ref}
      className={cn('flex w-full flex-col gap-1.5', className)}
      {...props}
    />
  );
};

const Message = Object.assign(MessageRoot, {
  Avatar: MessageAvatar,
  Content: MessageContent,
  Header: MessageHeader,
  Footer: MessageFooter,
  Group: MessageGroup,
});

export { Message };
export type {
  MessageAvatarProps,
  MessageContentProps,
  MessageFooterProps,
  MessageGroupProps,
  MessageHeaderProps,
  MessageProps,
  MessageVariant,
};
