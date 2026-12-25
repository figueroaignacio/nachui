'use client';

import { useEffect, useState } from 'react';
import { Conversation } from '../../ai/conversation';
import { Bubble } from '../../components/bubble';
import { Button } from '../../components/button';
import { Message } from '../../components/message';

const LINES = [
  'Reading the registry.',
  'Found 58 components across three families.',
  'Matching the request to prompt-input.tsx.',
  'Writing the demo.',
  'Regenerating the registry.',
  'Running the type check.',
  'Done. Two files changed.',
];

export function Streaming() {
  const [running, setRunning] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setMessages((previous) => {
        const next = LINES[previous.length % LINES.length];
        return next ? [...previous, next] : previous;
      });
    }, 900);
    return () => window.clearInterval(interval);
  }, [running]);

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setRunning((previous) => !previous)}>
          {running ? 'Stop stream' : 'Start stream'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setMessages([])}>
          Clear
        </Button>
      </div>
      <div className="bg-card h-64 w-full overflow-hidden rounded-lg shadow-sm">
        <Conversation className="h-full">
          {messages.length === 0 ? (
            <Conversation.Empty>
              <span className="text-foreground">Nothing yet</span>
              <span>Start the stream and scroll up to see the thread let go.</span>
            </Conversation.Empty>
          ) : (
            <Conversation.Content>
              {messages.map((text, index) => (
                <Message key={index}>
                  <Message.Content>
                    <Bubble variant="muted">
                      <Bubble.Content>{text}</Bubble.Content>
                    </Bubble>
                  </Message.Content>
                </Message>
              ))}
            </Conversation.Content>
          )}
          <Conversation.ScrollButton />
        </Conversation>
      </div>
    </div>
  );
}
