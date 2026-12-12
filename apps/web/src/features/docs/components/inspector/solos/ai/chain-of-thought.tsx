'use client';

import { ChainOfThought } from '@repo/ui/ai/chain-of-thought';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'ChainOfThought',
  scope: { ChainOfThought },
  children: '…',
  controls: { defaultOpen: flag(true) },
  render: ({ defaultOpen }) => (
    <ChainOfThought defaultOpen={defaultOpen} className="w-96">
      <ChainOfThought.Header />
      <ChainOfThought.Content>
        <ChainOfThought.Step label="Understanding the request" status="complete" />
        <ChainOfThought.Step
          label="Searching the documentation"
          description="Looking for the theming pages"
          status="active"
        />
        <ChainOfThought.Step label="Writing the answer" status="pending" />
      </ChainOfThought.Content>
    </ChainOfThought>
  ),
});
