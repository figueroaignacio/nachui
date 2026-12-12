'use client';

import { Callout } from '@repo/ui/components/callout';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Callout',
  scope: { Callout },
  children: '…',
  controls: { variant: choice(['default', 'info', 'warning', 'danger', 'success'], 'default') },
  render: ({ variant }) => (
    <Callout variant={variant} className="max-w-lg">
      <Callout.Title>Note</Callout.Title>
      <Callout.Content>
        The CLI reads NACHUI_TOKEN from your shell first, then .env.local.
      </Callout.Content>
    </Callout>
  ),
});
