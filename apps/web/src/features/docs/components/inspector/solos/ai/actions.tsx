'use client';

import { Actions } from '@repo/ui/ai/actions';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Actions',
  scope: { Actions },
  children: '…',
  controls: { align: choice(['start', 'end'], 'start') },
  render: ({ align }) => (
    <Actions align={align} className="w-80">
      <Actions.Copy text="Keep the open state in one place." />
      <Actions.Button label="Retry">
        <Actions.Icons.retry />
      </Actions.Button>
      <Actions.Button label="Good response">
        <Actions.Icons.thumbsUp />
      </Actions.Button>
      <Actions.Button label="Bad response">
        <Actions.Icons.thumbsDown />
      </Actions.Button>
    </Actions>
  ),
});
