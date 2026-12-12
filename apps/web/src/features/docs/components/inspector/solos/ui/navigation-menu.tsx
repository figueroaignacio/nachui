'use client';

import { NavigationMenu } from '@repo/ui/components/navigation-menu';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'NavigationMenu',
  scope: { NavigationMenu },
  children: '…',
  controls: {},
  render: () => (
    <NavigationMenu>
      <NavigationMenu.Item>
        <NavigationMenu.Trigger className="text-sm">Products</NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <NavigationMenu.Link
            href="#analytics"
            title="Analytics"
            description="See what people use."
          />
          <NavigationMenu.Link
            href="#automations"
            title="Automations"
            description="Run work on a schedule."
          />
        </NavigationMenu.Content>
      </NavigationMenu.Item>
    </NavigationMenu>
  ),
});
