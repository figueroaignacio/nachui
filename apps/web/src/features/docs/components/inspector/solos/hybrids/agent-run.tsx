'use client';

import { AgentRun, type AgentStep } from '@repo/ui/hybrids/agent-run';

import { choice, defineSolo, flag } from '../define';

const STEPS: AgentStep[] = [
  { id: 'read', title: 'Read the auth module', status: 'complete', detail: 'Scanned 12 files' },
  { id: 'write', title: 'Rewrite the session store', status: 'complete' },
  { id: 'test', title: 'Run the tests', status: 'complete', detail: '14 tests, all green' },
];

export default defineSolo({
  name: 'AgentRun',
  scope: { AgentRun },
  controls: {
    status: choice(['idle', 'running', 'complete', 'error'], 'complete'),
    defaultOpen: flag(true),
  },
  render: ({ status, defaultOpen }) => (
    <div className="w-[32rem]">
      <AgentRun
        title="Refactoring the auth module"
        status={status}
        steps={STEPS}
        defaultOpen={defaultOpen}
        usage={{ used: 38400, max: 200000 }}
        answer={<p>The session and token stores now share one CookieStore interface.</p>}
      />
    </div>
  ),
});
