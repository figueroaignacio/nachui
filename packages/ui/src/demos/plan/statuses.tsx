'use client';

import { Plan } from '../../ai/plan';

export function Statuses() {
  return (
    <div className="w-full max-w-lg">
      <Plan>
        <Plan.Header title="Fix the failing checkout test" completed={1} total={5} />
        <Plan.Content>
          <Plan.Step status="complete">Reproduce the failure</Plan.Step>
          <Plan.Step status="running" description="pnpm test src/checkout">
            Run the checkout suite
          </Plan.Step>
          <Plan.Step status="error" description="2 errors in src/checkout/total.ts">
            Type check
          </Plan.Step>
          <Plan.Step status="skipped" description="Nothing user facing changed">
            Update the changelog
          </Plan.Step>
          <Plan.Step status="pending">Open the pull request</Plan.Step>
        </Plan.Content>
      </Plan>
    </div>
  );
}
