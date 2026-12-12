'use client';

import { Subagent } from '../../ai/subagent';

export function Statuses() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Subagent status="pending" defaultOpen={false}>
        <Subagent.Header name="docs-writer" task="Update the checkout docs" meta="After the fix" />
        <Subagent.Content>
          <Subagent.Result>Starts when the fix is merged.</Subagent.Result>
        </Subagent.Content>
      </Subagent>
      <Subagent status="running" defaultOpen={false}>
        <Subagent.Header name="test-runner" task="Run the checkout suite" meta="1 tool · 4s" />
        <Subagent.Content>
          <Subagent.Result>Running 42 tests in src/checkout.</Subagent.Result>
        </Subagent.Content>
      </Subagent>
      <Subagent status="complete" defaultOpen={false}>
        <Subagent.Header
          name="code-explorer"
          task="Find where the discount is applied"
          meta="2 tools · 9s"
        />
        <Subagent.Content>
          <Subagent.Result>The discount runs in applyDiscount, line 38.</Subagent.Result>
        </Subagent.Content>
      </Subagent>
      <Subagent status="error" defaultOpen>
        <Subagent.Header name="migration" task="Backfill the order totals" meta="1 tool · 2s" />
        <Subagent.Content>
          <Subagent.Result>
            The database refused the connection. Nothing was written.
          </Subagent.Result>
        </Subagent.Content>
      </Subagent>
      <Subagent status="stopped" defaultOpen={false}>
        <Subagent.Header name="refactor" task="Split the cart module" meta="3 tools · 21s" />
        <Subagent.Content>
          <Subagent.Result>
            You stopped this run. The files it changed are untouched.
          </Subagent.Result>
        </Subagent.Content>
      </Subagent>
    </div>
  );
}
