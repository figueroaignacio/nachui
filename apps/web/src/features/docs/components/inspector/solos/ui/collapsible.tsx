'use client';

import { Collapsible } from '@repo/ui/components/collapsible';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Collapsible',
  scope: { Collapsible },
  children: '…',
  controls: {
    variant: choice(['default', 'bordered', 'card'], 'default'),
    defaultOpen: flag(),
    disabled: flag(),
  },
  render: ({ variant, defaultOpen, disabled }) => (
    <Collapsible variant={variant} defaultOpen={defaultOpen} disabled={disabled} className="w-80">
      <Collapsible.Trigger>
        <span className="text-sm font-medium">Advanced options</span>
      </Collapsible.Trigger>
      <Collapsible.Content>
        <p className="text-muted-foreground pt-3 text-sm">Build command: pnpm build</p>
      </Collapsible.Content>
    </Collapsible>
  ),
});
