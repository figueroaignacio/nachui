'use client';

import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { Popover } from '@repo/ui/components/popover';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Popover',
  scope: { Button, Input, Popover },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-80 w-[30rem]">
      <Popover open={open} onOpenChange={(next) => set('open', next)}>
        <Popover.Trigger asChild>
          <Button variant="outline">Rename</Button>
        </Popover.Trigger>
        <Popover.Content aria-label="Rename project" className="flex w-64 flex-col gap-3">
          <Input aria-label="Project name" defaultValue="storefront-web" />
          <Popover.Close asChild>
            <Button size="sm">Save</Button>
          </Popover.Close>
        </Popover.Content>
      </Popover>
    </SoloFrame>
  ),
});
