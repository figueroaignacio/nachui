'use client';

import { Avatar } from '@repo/ui/components/avatar';
import { Button } from '@repo/ui/components/button';
import { HoverCard } from '@repo/ui/components/hover-card';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'HoverCard',
  scope: { Avatar, Button, HoverCard },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-72 w-[30rem]">
      <HoverCard open={open} onOpenChange={(next) => set('open', next)}>
        <HoverCard.Trigger asChild>
          <Button variant="link">@figueroaignacio</Button>
        </HoverCard.Trigger>
        <HoverCard.Content className="w-72">
          <div className="flex gap-3">
            <Avatar>
              <Avatar.Fallback>IF</Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold">@figueroaignacio</p>
              <p className="text-muted-foreground text-xs">Building NachUI.</p>
            </div>
          </div>
        </HoverCard.Content>
      </HoverCard>
    </SoloFrame>
  ),
});
