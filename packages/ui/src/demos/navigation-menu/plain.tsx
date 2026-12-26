'use client';

import { NavigationMenu } from '../../components/navigation-menu';
import { CodeIcon } from '../../icons/code';
import { PaletteIcon } from '../../icons/palette';

export function Plain() {
  return (
    <NavigationMenu variant="plain" className="min-h-56 w-full max-w-sm items-start">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger className="text-sm">Products</NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <NavigationMenu.Link
            href="#"
            title="Themes"
            description="Tokens for light and dark."
            icon={<PaletteIcon size={16} />}
          />
          <NavigationMenu.Link
            href="#"
            title="CLI"
            description="Pull source files into your project."
            icon={<CodeIcon size={16} />}
          />
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <a
        href="#pricing"
        className="text-muted-foreground hover:text-foreground flex min-h-9 items-center text-sm transition-colors"
      >
        Pricing
      </a>
    </NavigationMenu>
  );
}
