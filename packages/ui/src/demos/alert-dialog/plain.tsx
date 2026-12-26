'use client';

import { AlertDialog } from '../../components/alert-dialog';
import { Button } from '../../components/button';

export function Plain() {
  return (
    <AlertDialog variant="plain">
      <AlertDialog.Trigger asChild>
        <Button variant="outline">Leave workspace</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Leave Northwind?</AlertDialog.Title>
          <AlertDialog.Description>
            You lose access to its projects right away. An admin can invite you again.
          </AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Stay</AlertDialog.Cancel>
          <AlertDialog.Action>Leave</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog>
  );
}
