'use client';

import { Button } from '@repo/ui/components/button';
import { Tooltip } from '@repo/ui/components/tooltip';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Tooltip',
  scope: { Button, Tooltip },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-60 w-[26rem]">
      <Tooltip open={open} onOpenChange={(next) => set('open', next)}>
        <Tooltip.Trigger asChild>
          <Button variant="outline">Hover me</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>Copy the link to this page</Tooltip.Content>
      </Tooltip>
    </SoloFrame>
  ),
});
