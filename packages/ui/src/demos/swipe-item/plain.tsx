'use client';

import * as React from 'react';
import { Button } from '../../components/button';
import { SwipeItem } from '../../components/swipe-item';
import { Toast, useToast } from '../../components/toast';
import { ArchiveIcon } from '../../icons/archive';
import { TrashIcon } from '../../icons/trash';

type Message = { id: string; from: string; subject: string; time: string };

const inbox: Message[] = [
  { id: 'm1', from: 'Lucía Pereyra', subject: 'Budget for March', time: '9:41' },
  { id: 'm2', from: 'Martín Ríos', subject: 'Design review notes', time: '9:12' },
  { id: 'm3', from: 'Support', subject: 'Ticket #482 was resolved', time: '8:30' },
  { id: 'm4', from: 'Billing', subject: 'Your November invoice', time: 'Mon' },
];

function Inbox() {
  const { toast } = useToast();
  const [messages, setMessages] = React.useState(inbox);

  const remove = (message: Message, archived: boolean) => {
    const index = messages.findIndex((item) => item.id === message.id);
    setMessages((current) => current.filter((item) => item.id !== message.id));
    toast({
      title: archived ? 'Conversation archived' : 'Conversation deleted',
      description: message.subject,
      action: {
        label: 'Undo',
        onClick: () =>
          setMessages((current) => {
            if (current.some((item) => item.id === message.id)) return current;
            const next = [...current];
            next.splice(Math.min(index, next.length), 0, message);
            return next;
          }),
      },
    });
  };

  if (messages.length === 0) {
    return (
      <div className="flex w-full max-w-sm flex-col items-center gap-3 py-8 text-center">
        <p className="text-muted-foreground text-sm">You are all caught up.</p>
        <Button variant="outline" size="sm" onClick={() => setMessages(inbox)}>
          Restore messages
        </Button>
      </div>
    );
  }

  return (
    <ul aria-label="Inbox" className="flex w-full max-w-sm flex-col gap-2">
      {messages.map((message) => (
        <li key={message.id}>
          <SwipeItem variant="plain" className="rounded-lg shadow-xs">
            <SwipeItem.Action
              side="start"
              label="Archive"
              releaseLabel="Release to archive"
              icon={<ArchiveIcon />}
              onAction={() => remove(message, true)}
            />
            <SwipeItem.Action
              side="end"
              tone="destructive"
              label="Delete"
              releaseLabel="Release to delete"
              icon={<TrashIcon />}
              onAction={() => remove(message, false)}
            />
            <SwipeItem.Content className="flex items-center gap-1 py-2 ps-4 pe-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium">{message.from}</p>
                  <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                    {message.time}
                  </span>
                </div>
                <p className="text-muted-foreground truncate text-xs">{message.subject}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 pointer-coarse:size-11"
                aria-label={`Archive ${message.subject}`}
                onClick={() => remove(message, true)}
              >
                <ArchiveIcon size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 pointer-coarse:size-11"
                aria-label={`Delete ${message.subject}`}
                onClick={() => remove(message, false)}
              >
                <TrashIcon size={16} />
              </Button>
            </SwipeItem.Content>
          </SwipeItem>
        </li>
      ))}
    </ul>
  );
}

export function Plain() {
  return (
    <Toast.Provider>
      <Inbox />
    </Toast.Provider>
  );
}
