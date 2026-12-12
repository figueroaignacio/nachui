'use client';

import { Button } from '@repo/ui/components/button';
import { DropdownMenu } from '@repo/ui/components/dropdown-menu';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'DropdownMenu',
  scope: { Button, DropdownMenu },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-80 w-[30rem] items-start pt-12">
      <DropdownMenu open={open} onOpenChange={(next) => set('open', next)}>
        <DropdownMenu.Trigger asChild>
          <Button variant="outline">Options</Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="start">
          <DropdownMenu.Label>Project</DropdownMenu.Label>
          <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item>Archive</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu>
    </SoloFrame>
  ),
});
