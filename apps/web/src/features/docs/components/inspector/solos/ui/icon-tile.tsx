'use client';

import { IconTile } from '@repo/ui/components/icon-tile';
import { FolderIcon } from '@repo/ui/icons/folder';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'IconTile',
  scope: { IconTile, FolderIcon },
  children: '<FolderIcon />',
  controls: {
    variant: choice(['outline', 'elevated', 'soft', 'solid', 'frame'], 'outline'),
    size: choice(['xs', 'sm', 'default', 'lg', 'xl'], 'default'),
    radius: choice(['default', 'full'], 'default'),
    tone: choice(
      ['default', 'muted', 'primary', 'success', 'warning', 'info', 'destructive'],
      'default',
    ),
  },
  render: ({ variant, size, radius, tone }) => (
    <IconTile variant={variant} size={size} radius={radius} tone={tone}>
      <FolderIcon />
    </IconTile>
  ),
});
