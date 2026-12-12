'use client';

import { Plan } from '@repo/ui/ai/plan';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Plan',
  scope: { Plan },
  children: '…',
  controls: { defaultOpen: flag(true) },
  render: ({ defaultOpen }) => (
    <Plan defaultOpen={defaultOpen} className="w-96">
      <Plan.Header title="Fix the failing checkout test" completed={1} total={3} />
      <Plan.Content>
        <Plan.Step status="complete">Reproduce the failure</Plan.Step>
        <Plan.Step status="active" description="pnpm test src/checkout">
          Run the checkout suite
        </Plan.Step>
        <Plan.Step status="pending">Open the pull request</Plan.Step>
      </Plan.Content>
    </Plan>
  ),
});
