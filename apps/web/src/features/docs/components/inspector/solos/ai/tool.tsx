'use client';

import { Tool } from '@repo/ui/ai/tool';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Tool',
  scope: { Tool },
  children: '…',
  controls: {
    status: choice(
      ['pending', 'awaiting-approval', 'running', 'complete', 'error', 'denied'],
      'complete',
    ),
    defaultOpen: flag(true),
  },
  render: ({ status, defaultOpen }) => (
    <Tool status={status} defaultOpen={defaultOpen} className="w-96">
      <Tool.Header name="search_code" description="Finds where a symbol is used" />
      <Tool.Content>
        <Tool.Input value={{ query: 'applyDiscount', path: 'src/checkout' }} />
        <Tool.Output value={[{ file: 'src/checkout/total.ts', line: 38 }]} />
      </Tool.Content>
    </Tool>
  ),
});
