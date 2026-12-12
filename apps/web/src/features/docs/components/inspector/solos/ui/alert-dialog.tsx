'use client';

import { AlertDialog } from '@repo/ui/components/alert-dialog';
import { Button } from '@repo/ui/components/button';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'AlertDialog',
  scope: { AlertDialog, Button },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame>
      <AlertDialog open={open} onOpenChange={(next) => set('open', next)}>
        <AlertDialog.Trigger asChild>
          <Button variant="outline">Delete project</Button>
        </AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete project?</AlertDialog.Title>
            <AlertDialog.Description>
              This deletes northwind-web and its 14 deployments. You cannot undo this.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Keep project</AlertDialog.Cancel>
            <AlertDialog.Action variant="destructive">Delete project</AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </SoloFrame>
  ),
});
