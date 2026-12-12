'use client';

import { Avatar } from '@repo/ui/components/avatar';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Avatar',
  scope: { Avatar },
  children: '…',
  controls: { size: choice(['sm', 'md', 'lg'], 'md') },
  render: ({ size }) => (
    <Avatar size={size}>
      <Avatar.Fallback>IF</Avatar.Fallback>
    </Avatar>
  ),
});
