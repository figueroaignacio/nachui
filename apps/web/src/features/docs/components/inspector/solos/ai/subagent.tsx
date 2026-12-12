'use client';

import { Subagent } from '@repo/ui/ai/subagent';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Subagent',
  scope: { Subagent },
  children: '…',
  controls: {
    status: choice(['pending', 'running', 'complete', 'error', 'stopped'], 'running'),
    defaultOpen: flag(true),
  },
  render: ({ status, defaultOpen }) => (
    <Subagent status={status} defaultOpen={defaultOpen} className="w-[30rem]">
      <Subagent.Header
        name="code-explorer"
        task="Find where the discount is applied"
        meta="2 tools"
      />
      <Subagent.Content>
        <Subagent.Result>
          The discount runs in applyDiscount, after the subtotal is rounded.
        </Subagent.Result>
      </Subagent.Content>
    </Subagent>
  ),
});
