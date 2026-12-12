'use client';

import { ScrollArea } from '@repo/ui/components/scroll-area';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'ScrollArea',
  scope: { ScrollArea },
  children: '…',
  controls: { type: choice(['auto', 'always', 'hover', 'scroll'], 'hover'), fade: flag(true) },
  render: ({ type, fade }) => (
    <ScrollArea
      type={type}
      fade={fade}
      label="Releases"
      className="bg-card h-56 w-56 rounded-lg shadow-sm"
    >
      <div className="flex flex-col gap-3 p-4 text-sm">
        {Array.from({ length: 16 }, (_, index) => (
          <p key={index}>v1.{16 - index}.0</p>
        ))}
      </div>
    </ScrollArea>
  ),
});
