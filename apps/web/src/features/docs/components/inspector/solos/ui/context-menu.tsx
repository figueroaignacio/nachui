'use client';

import { ContextMenu } from '@repo/ui/components/context-menu';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'ContextMenu',
  scope: { ContextMenu },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-80 w-[30rem] items-start pt-10">
      <ContextMenu open={open} onOpenChange={(next) => set('open', next)}>
        <ContextMenu.Trigger className="bg-hatch text-muted-foreground flex h-24 w-64 items-center justify-center rounded-lg text-sm">
          Right click here
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>
            Rename
            <ContextMenu.Shortcut>F2</ContextMenu.Shortcut>
          </ContextMenu.Item>
          <ContextMenu.Item>Copy</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item variant="destructive">Delete</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>
    </SoloFrame>
  ),
});
