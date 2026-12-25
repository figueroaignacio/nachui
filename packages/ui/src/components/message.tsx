import * as React from 'react';
import { cn } from '../lib/cn';
import { ARRIVE, useArrival } from '../lib/arrival';

interface MessageProps extends React.ComponentProps<'div'> {
  align?: 'start' | 'end';
}

type MessageAvatarProps = React.ComponentProps<'div'>;
type MessageContentProps = React.ComponentProps<'div'>;
type MessageHeaderProps = React.ComponentProps<'div'>;
type MessageFooterProps = React.ComponentProps<'div'>;
type MessageGroupProps = React.ComponentProps<'div'>;

const MessageRoot = ({ className, align = 'start', ref, ...props }: MessageProps) => {
  const arrived = useArrival();

  return (
    <div
      data-slot="message"
      ref={ref}
      data-align={align}
      className={cn(
        'group/message flex w-full items-end gap-2',
        align === 'end' ? 'origin-bottom-right flex-row-reverse' : 'origin-bottom-left',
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
      className={cn('shrink-0 self-end', className)}
      {...props}
    />
  );
};

const MessageContent = ({ className, ref, ...props }: MessageContentProps) => {
  return (
    <div
      data-slot="message-content"
      ref={ref}
      className={cn(
        'flex max-w-[75%] min-w-0 flex-col items-start gap-1',
        'group-data-[align=end]/message:items-end',
        className,
      )}
      {...props}
    />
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

const MessageFooter = ({ className, ref, ...props }: MessageFooterProps) => {
  return (
    <div
      data-slot="message-footer"
      ref={ref}
      className={cn('text-muted-foreground flex items-center gap-1 px-1 text-[11px]', className)}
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
};
