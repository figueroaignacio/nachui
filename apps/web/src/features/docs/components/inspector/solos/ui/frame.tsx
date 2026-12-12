'use client';

import { Button } from '@repo/ui/components/button';
import { Frame } from '@repo/ui/components/frame';

import { choice, defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Frame',
  scope: { Button, Frame },
  children: '…',
  controls: {
    variant: choice(['default', 'ghost'], 'default'),
    spacing: choice(['sm', 'default', 'lg'], 'default'),
    stacked: flag(),
    dense: flag(),
  },
  render: ({ variant, spacing, stacked, dense }) => (
    <Frame variant={variant} spacing={spacing} stacked={stacked} dense={dense} className="w-96">
      <Frame.Header>
        <Frame.Title>Workspace</Frame.Title>
        <Frame.Description>Plan and usage for the acme team.</Frame.Description>
      </Frame.Header>
      <Frame.Panel>
        <p className="text-sm">Pro plan, 4,210 of 10,000 requests</p>
      </Frame.Panel>
      <Frame.Footer className="justify-end">
        <Button size="sm" variant="outline">
          Manage plan
        </Button>
      </Frame.Footer>
    </Frame>
  ),
});
