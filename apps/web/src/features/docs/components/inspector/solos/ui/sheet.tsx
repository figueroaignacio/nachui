'use client';

import { Button } from '@repo/ui/components/button';
import { Sheet } from '@repo/ui/components/sheet';

import { choice, defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Sheet',
  scope: { Button, Sheet },
  children: '…',
  controls: { open: state(), side: choice(['right', 'left', 'top', 'bottom'], 'right') },
  render: ({ open, side }, set) => (
    <SoloFrame>
      <Sheet open={open} onOpenChange={(next) => set('open', next)}>
        <Sheet.Trigger asChild>
          <Button variant="outline">Filters</Button>
        </Sheet.Trigger>
        <Sheet.Content side={side}>
          <Sheet.Header>
            <Sheet.Title>Filters</Sheet.Title>
            <Sheet.Description>Narrow the deployments list.</Sheet.Description>
          </Sheet.Header>
          <Sheet.Footer>
            <Sheet.Close asChild>
              <Button size="sm">Apply</Button>
            </Sheet.Close>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet>
    </SoloFrame>
  ),
});
