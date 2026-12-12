'use client';

import { Message } from '@repo/ui/components/message';
import { Avatar } from '@repo/ui/components/avatar';
import { Bubble } from '@repo/ui/components/bubble';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Message',
  scope: { Message, Avatar, Bubble },
  children: '…',
  controls: { align: choice(['start', 'end'], 'start') },
  render: ({ align }) => (
    <Message align={align} className="w-96">
      <Message.Avatar>
        <Avatar size="sm">
          <Avatar.Fallback>AL</Avatar.Fallback>
        </Avatar>
      </Message.Avatar>
      <Message.Content>
        <Message.Header>Ana López</Message.Header>
        <Bubble variant={align === 'end' ? 'default' : 'secondary'} align={align}>
          <Bubble.Content>Pushed the fix to main.</Bubble.Content>
        </Bubble>
      </Message.Content>
    </Message>
  ),
});
