'use client';

import { Terminal } from '@repo/ui/ai/terminal';

import { choice, defineSolo, range } from '../define';

const OUTPUT =
  ' RUN  v4.1.8 /app\n\n ✓ src/checkout/cart.test.ts (6 tests) 14ms\n × src/checkout/total.test.ts\n\n Tests  1 failed | 12 passed (13)';

export default defineSolo({
  name: 'Terminal',
  scope: { Terminal },
  children: '…',
  controls: { status: choice(['running', 'complete'], 'complete'), exitCode: range(0, 1, 1, 1) },
  render: ({ status, exitCode }) => (
    <div className="w-[32rem]">
      <Terminal
        command="pnpm test src/checkout"
        output={OUTPUT}
        status={status}
        exitCode={status === 'complete' ? exitCode : undefined}
        duration={status === 'complete' ? '4.2s' : undefined}
      >
        <Terminal.Header>
          <Terminal.CopyButton />
        </Terminal.Header>
        <Terminal.Content />
      </Terminal>
    </div>
  ),
});
