'use client';

import { Badge } from '../../components/badge';
import { NavigationMenu } from '../../components/navigation-menu';
import { BookIcon } from '../../icons/book';
import { PuzzleIcon } from '../../icons/puzzle';
import { ServerIcon } from '../../icons/server';

const resources = [
  {
    icon: PuzzleIcon,
    title: 'Components',
    description: 'Free and open source, forever.',
    badge: { variant: 'success', label: 'Open source' },
  },
  {
    icon: BookIcon,
    title: 'Changelog',
    description: '12 components shipped since v2.13.',
    badge: { variant: 'info', label: 'New' },
  },
  {
    icon: ServerIcon,
    title: 'MCP server',
    description: 'Pull component source into your editor.',
    badge: { variant: 'warning', label: 'Beta' },
  },
] as const;

export function Badges() {
  return (
    <div className="min-h-72 w-full max-w-lg">
      <NavigationMenu className="px-4">
        <NavigationMenu.Item>
          <NavigationMenu.Trigger className="text-sm">Resources</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            {resources.map((resource) => (
              <NavigationMenu.Link
                key={resource.title}
                href="#"
                title={resource.title}
                description={resource.description}
                badge={<Badge variant={resource.badge.variant}>{resource.badge.label}</Badge>}
                icon={<resource.icon size={16} />}
              />
            ))}
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu>
    </div>
  );
}
