'use client';

import { PromptInput } from '@repo/ui/ai/prompt-input';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'PromptInput',
  scope: { PromptInput },
  children: '…',
  controls: {
    status: choice(['ready', 'submitted', 'streaming', 'error'], 'ready'),
    disabled: flag(),
  },
  render: ({ status, disabled }) => (
    <div className="w-[30rem]">
      <PromptInput status={status} disabled={disabled} onSubmit={() => {}}>
        <PromptInput.Body>
          <PromptInput.Textarea placeholder="Ask about any component…" />
        </PromptInput.Body>
        <PromptInput.Footer>
          <PromptInput.Tools>
            <PromptInput.AddAttachments />
          </PromptInput.Tools>
          <PromptInput.Submit />
        </PromptInput.Footer>
      </PromptInput>
    </div>
  ),
});
