'use client';

import { useState } from 'react';
import { SearchCommand, type SearchItem } from '../../hybrids/search-command';
import { FileTextIcon } from '../../icons/file-text';
import { HomeIcon } from '../../icons/home';
import { LogOutIcon } from '../../icons/log-out';
import { MoonIcon } from '../../icons/moon';
import { PackageIcon } from '../../icons/package';
import { SparklesIcon } from '../../icons/sparkles';
import { UserIcon } from '../../icons/user';

export function Default() {
  const [last, setLast] = useState<string | null>(null);

  const items: SearchItem[] = [
    {
      id: 'home',
      label: 'Home',
      group: 'Pages',
      icon: <HomeIcon size={16} />,
      shortcut: ['G', 'H'],
    },
    {
      id: 'docs',
      label: 'Documentation',
      group: 'Pages',
      icon: <FileTextIcon size={16} />,
      shortcut: ['G', 'D'],
    },
    {
      id: 'icons',
      label: 'Icons',
      group: 'Pages',
      icon: <SparklesIcon size={16} />,
      keywords: ['svg', 'glyph'],
    },
    {
      id: 'button',
      label: 'Button',
      group: 'Components',
      description: 'Actions, in five variants',
      icon: <PackageIcon size={16} />,
    },
    {
      id: 'dialog',
      label: 'Dialog',
      group: 'Components',
      description: 'A modal with focus trapped',
      icon: <PackageIcon size={16} />,
    },
    {
      id: 'chat',
      label: 'Chat',
      group: 'Components',
      description: 'The whole thread in one piece',
      icon: <PackageIcon size={16} />,
      keywords: ['ai', 'hybrid'],
    },
    {
      id: 'theme',
      label: 'Toggle theme',
      group: 'Actions',
      icon: <MoonIcon size={16} />,
      shortcut: ['T'],
    },
    { id: 'profile', label: 'Open profile', group: 'Actions', icon: <UserIcon size={16} /> },
    {
      id: 'signout',
      label: 'Sign out',
      group: 'Actions',
      icon: <LogOutIcon size={16} />,
      disabled: true,
    },
  ];

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchCommand
        items={items}
        placeholder="Search docs, components, actions…"
        onSelect={(item) => setLast(item.label)}
      />
      <p className="text-muted-foreground text-xs">
        {last ? `Selected ${last}` : 'Press ⌘K or select the field'}
      </p>
    </div>
  );
}
