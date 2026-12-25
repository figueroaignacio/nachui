'use client';

import { useState } from 'react';
import { PromptInput, type PromptInputStatus } from '../../ai/prompt-input';
import { ToggleGroup } from '../../components/toggle-group';

const STATUSES: PromptInputStatus[] = ['ready', 'submitted', 'streaming', 'error'];

export function Statuses() {
  const [status, setStatus] = useState<PromptInputStatus>('ready');

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ToggleGroup
        type="single"
        size="sm"
        required
        value={status}
        onValueChange={(value) => setStatus(value as PromptInputStatus)}
        aria-label="Prompt status"
      >
        {STATUSES.map((value) => (
          <ToggleGroup.Item key={value} value={value} className="text-xs">
            {value}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup>
      <PromptInput>
        <PromptInput.Body>
          <PromptInput.Textarea placeholder="The submit button reflects the status…" />
        </PromptInput.Body>
        <PromptInput.Footer>
          <PromptInput.Tools>
            <PromptInput.AddAttachments />
          </PromptInput.Tools>
          <PromptInput.Submit status={status} onStop={() => setStatus('ready')} />
        </PromptInput.Footer>
      </PromptInput>
    </div>
  );
}
