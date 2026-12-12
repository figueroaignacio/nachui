'use client';

import { Composer } from '@repo/ui/hybrids/composer';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Composer',
  scope: { Composer },
  controls: {
    status: choice(['ready', 'submitted', 'streaming', 'error'], 'ready'),
    disabled: flag(),
  },
  render: ({ status, disabled }) => (
    <div className="w-[32rem]">
      <Composer
        onSend={() => {}}
        status={status}
        disabled={disabled}
        suggestions={['What is NachUI?', 'Install the CLI']}
        context={{ used: 12400, max: 128000 }}
        placeholder="Ask about any component…"
      />
    </div>
  ),
});
