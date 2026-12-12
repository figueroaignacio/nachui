'use client';

import { Label } from '@repo/ui/components/label';
import { Input } from '@repo/ui/components/input';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'Label',
  scope: { Label, Input },
  children: 'Workspace name',
  controls: {},
  render: () => (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor="solo-label">Workspace name</Label>
      <Input id="solo-label" defaultValue="Northwind Labs" />
    </div>
  ),
});
