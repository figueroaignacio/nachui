'use client';

import { PromptInput, type PromptInputStatus } from '@nachui/ui/ai/prompt-input';
import * as React from 'react';
import { ModelPicker } from '@/features/shell/model-picker';
import { COPY, MESSAGE_MAX_CHARS } from '@/lib/copy';
import type { StudioModel } from '@/lib/types';

export function Composer({
  status,
  model,
  onModelChange,
  onSend,
  onStop,
  disabled,
  placeholder = COPY.workspace.changePlaceholder,
}: {
  status: PromptInputStatus;
  model: StudioModel;
  onModelChange: (model: StudioModel) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [tooLong, setTooLong] = React.useState(false);
  return (
    <>
      <PromptInput
        status={status}
        disabled={disabled}
        className="bg-card shadow-lg"
        onSubmit={(message) => {
          const text = message.text.trim();
          if (text.length > MESSAGE_MAX_CHARS) {
            setTooLong(true);
            return false;
          }
          setTooLong(false);
          if (text) onSend(text);
        }}
      >
        <PromptInput.Body>
          <PromptInput.Textarea aria-label={placeholder} placeholder={placeholder} />
        </PromptInput.Body>
        <PromptInput.Footer>
          <PromptInput.Tools>
            <ModelPicker value={model} onValueChange={onModelChange} disabled={disabled} />
          </PromptInput.Tools>
          <PromptInput.Submit status={status} onStop={onStop} />
        </PromptInput.Footer>
      </PromptInput>
      {tooLong ? (
        <p role="alert" className="text-destructive-text text-sm">
          {COPY.chat.tooLong}
        </p>
      ) : null}
    </>
  );
}
