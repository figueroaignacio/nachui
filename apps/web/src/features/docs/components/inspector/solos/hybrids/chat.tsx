'use client';

import { Chat, type ChatMessage } from '@repo/ui/hybrids/chat';

import { choice, defineSolo } from '../define';

const THREAD: ChatMessage[] = [
  { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'How do I show a tool call?' }] },
  {
    id: 'a1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'Use Tool. It folds the call into a card with its status.' }],
  },
];

export default defineSolo({
  name: 'Chat',
  scope: { Chat },
  controls: { status: choice(['ready', 'submitted', 'streaming', 'error'], 'ready') },
  render: ({ status }) => (
    <div className="bg-card h-[26rem] w-[34rem] overflow-hidden rounded-lg shadow-sm">
      <Chat messages={THREAD} status={status} onSend={() => {}} suggestions={['What is NachUI?']} />
    </div>
  ),
});
