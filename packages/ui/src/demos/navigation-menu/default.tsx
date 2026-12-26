'use client';

import { NavigationMenu } from '../../components/navigation-menu';
import { BookIcon } from '../../icons/book';
import { CodeIcon } from '../../icons/code';
import { PaletteIcon } from '../../icons/palette';
import { PuzzleIcon } from '../../icons/puzzle';
import { ServerIcon } from '../../icons/server';

const products = [
  {
    icon: PuzzleIcon,
    title: 'Components',
    description: 'Buttons, dialogs and forms you copy into your project.',
    href: '#',
  },
  {
    icon: PaletteIcon,
    title: 'Themes',
    description: 'Colors and radii for light and dark, all from one file.',
    href: '#',
  },
  {
    icon: CodeIcon,
    title: 'CLI',
    description: 'Pull the source of any component from the terminal.',
    href: '#',
  },
];

const resources = [
  {
    icon: BookIcon,
    title: 'Guides',
    description: 'How to install, theme and test what you copy.',
    href: '#',
  },
  {
    icon: ServerIcon,
    title: 'MCP server',
    description: 'Let your editor read the components for you.',
    href: '#',
  },
];

export function Default() {
  return (
    <div className="min-h-72 w-full max-w-lg">
      <NavigationMenu className="px-4">
        {[
          { label: 'Products', links: products },
          { label: 'Resources', links: resources },
        ].map(({ label, links }) => (
          <NavigationMenu.Item key={label}>
            <NavigationMenu.Trigger className="text-sm">{label}</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              {links.map((link) => (
                <NavigationMenu.Link
                  key={link.title}
                  href={link.href}
                  title={link.title}
                  description={link.description}
                  icon={<link.icon size={18} />}
                />
              ))}
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
        <a
          href="#pricing"
          className="text-muted-foreground hover:text-foreground flex min-h-9 items-center text-sm transition-colors"
        >
          Pricing
        </a>
      </NavigationMenu>
    </div>
  );
}
