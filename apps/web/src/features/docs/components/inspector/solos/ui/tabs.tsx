'use client';

import { Tabs } from '@repo/ui/components/tabs';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Tabs',
  scope: { Tabs },
  children: '…',
  controls: {
    variant: choice(['default', 'outline', 'underline', 'ghost'], 'default'),
    size: choice(['default', 'sm', 'lg'], 'default'),
  },
  render: ({ variant, size }) => (
    <Tabs defaultValue="account" variant={variant} size={size} className="w-96">
      <Tabs.List>
        <Tabs.Trigger value="account">Account</Tabs.Trigger>
        <Tabs.Trigger value="password">Password</Tabs.Trigger>
        <Tabs.Trigger value="team">Team</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="account" className="text-muted-foreground pt-3 text-sm">
        Make changes to your account here.
      </Tabs.Content>
      <Tabs.Content value="password" className="text-muted-foreground pt-3 text-sm">
        Change your password here.
      </Tabs.Content>
      <Tabs.Content value="team" className="text-muted-foreground pt-3 text-sm">
        Invite people to your workspace.
      </Tabs.Content>
    </Tabs>
  ),
});
