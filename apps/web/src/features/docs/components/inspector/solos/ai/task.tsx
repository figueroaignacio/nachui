'use client';

import { Task } from '@repo/ui/ai/task';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Task',
  scope: { Task },
  children: '…',
  controls: {
    status: choice(['pending', 'active', 'complete', 'error'], 'complete'),
    defaultOpen: flag(true),
  },
  render: ({ status, defaultOpen }) => (
    <Task defaultOpen={defaultOpen} className="w-96">
      <Task.Trigger title="Scanned the component registry" status={status} />
      <Task.Content>
        <Task.Item>Read 58 components across two families</Task.Item>
        <Task.Item>
          Matched the request to
          <Task.File>button.tsx</Task.File>
        </Task.Item>
      </Task.Content>
    </Task>
  ),
});
