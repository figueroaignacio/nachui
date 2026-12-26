'use client';

import { AlertDialog } from '../../components/alert-dialog';
import { Button } from '../../components/button';

const details = [
  { label: 'Deployments', value: '14' },
  { label: 'Domain', value: 'northwind.io' },
  { label: 'People losing access', value: '6' },
];

export function Details() {
  return (
    <AlertDialog>
      <AlertDialog.Trigger asChild>
        <Button variant="outline">Transfer project</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>
            Transfer northwind-web to the Acme Europe workspace?
          </AlertDialog.Title>
          <AlertDialog.Description>
            Your team loses access as soon as the transfer ends. Only an owner of Acme Europe can
            send it back.
          </AlertDialog.Description>
        </AlertDialog.Header>
        <dl className="divide-border border-border divide-y border-y text-sm">
          {details.map((detail) => (
            <div key={detail.label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{detail.label}</dt>
              <dd className="font-medium">{detail.value}</dd>
            </div>
          ))}
        </dl>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Keep it in Northwind</AlertDialog.Cancel>
          <AlertDialog.Action>Transfer to Acme Europe</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog>
  );
}
