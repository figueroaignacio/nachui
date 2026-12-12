'use client';

import { Drawer } from '@repo/ui/components/drawer';

import { choice, defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Drawer',
  scope: { Drawer },
  children: '…',
  controls: { open: state(), side: choice(['bottom', 'top', 'left', 'right'], 'bottom') },
  render: ({ open, side }, set) => (
    <SoloFrame>
      <Drawer open={open} onOpenChange={(next) => set('open', next)}>
        <Drawer.Trigger variant="outline">Activity</Drawer.Trigger>
        <Drawer.Content side={side}>
          <Drawer.Header>
            <Drawer.Title>Activity</Drawer.Title>
            <Drawer.Description>Everything that happened in Northwind today.</Drawer.Description>
          </Drawer.Header>
          <p className="text-muted-foreground text-sm">Build failed on main, 4 minutes ago.</p>
        </Drawer.Content>
      </Drawer>
    </SoloFrame>
  ),
});
