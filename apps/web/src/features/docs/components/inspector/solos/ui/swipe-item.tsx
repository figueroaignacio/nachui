'use client';

import { SwipeItem } from '@repo/ui/components/swipe-item';
import { ArchiveIcon } from '@repo/ui/icons/archive';
import { TrashIcon } from '@repo/ui/icons/trash';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'SwipeItem',
  scope: { SwipeItem, ArchiveIcon, TrashIcon },
  children: '…',
  controls: { disabled: flag() },
  render: ({ disabled }) => (
    <SwipeItem disabled={disabled} className="w-80 rounded-lg shadow-xs">
      <SwipeItem.Action side="start" label="Archive" icon={<ArchiveIcon />} onAction={() => {}} />
      <SwipeItem.Action
        side="end"
        tone="destructive"
        label="Delete"
        icon={<TrashIcon />}
        onAction={() => {}}
      />
      <SwipeItem.Content className="py-3 ps-4 pe-2 text-sm">
        Invoice #2041 is ready
      </SwipeItem.Content>
    </SwipeItem>
  ),
});
