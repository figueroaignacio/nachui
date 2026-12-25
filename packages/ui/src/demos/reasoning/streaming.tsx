'use client';

import { useState } from 'react';
import { Reasoning } from '../../ai/reasoning';
import { Button } from '../../components/button';

export function Streaming() {
  const [streaming, setStreaming] = useState(false);

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => setStreaming((previous) => !previous)}
      >
        {streaming ? 'Stop streaming' : 'Start streaming'}
      </Button>
      <Reasoning isStreaming={streaming} defaultOpen={false}>
        <Reasoning.Trigger />
        <Reasoning.Content>
          The panel opens on its own while the model is thinking and closes once the answer starts,
          keeping the reasoning close at hand instead of in the way.
        </Reasoning.Content>
      </Reasoning>
    </div>
  );
}
