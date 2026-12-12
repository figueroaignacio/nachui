'use client';

import { Reasoning } from '@repo/ui/ai/reasoning';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Reasoning',
  scope: { Reasoning },
  children: '…',
  controls: { isStreaming: flag(), defaultOpen: flag(true) },
  render: ({ isStreaming, defaultOpen }) => (
    <Reasoning
      isStreaming={isStreaming}
      duration={isStreaming ? undefined : 4}
      defaultOpen={defaultOpen}
      className="w-96"
    >
      <Reasoning.Trigger />
      <Reasoning.Content>
        The total is rounded before the discount is applied, so a 15% coupon loses a cent.
      </Reasoning.Content>
    </Reasoning>
  ),
});
