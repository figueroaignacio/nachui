'use client';

import { Button } from '@repo/ui/components/button';
import { Dialog } from '@repo/ui/components/dialog';
import { Input } from '@repo/ui/components/input';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Dialog',
  scope: { Button, Dialog, Input },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame>
      <Dialog open={open} onOpenChange={(next) => set('open', next)}>
        <Dialog.Trigger asChild>
          <Button>Invite teammate</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Invite to Northwind</Dialog.Title>
            <Dialog.Description>They get a join link that expires in 7 days.</Dialog.Description>
          </Dialog.Header>
          <Input type="email" label="Work email" placeholder="teammate@northwind.io" />
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button variant="outline">Cancel</Button>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Button>Send invite</Button>
            </Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    </SoloFrame>
  ),
});
