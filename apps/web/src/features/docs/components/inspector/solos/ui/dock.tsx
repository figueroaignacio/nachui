'use client';

import { Dock } from '@repo/ui/components/dock';
import { HomeIcon } from '@repo/ui/icons/home';
import { BookIcon } from '@repo/ui/icons/book';
import { SearchIcon } from '@repo/ui/icons/search';
import { SettingsIcon } from '@repo/ui/icons/settings';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'Dock',
  scope: { Dock, HomeIcon, BookIcon, SearchIcon, SettingsIcon },
  children: '…',
  controls: { magnify: flag(true) },
  render: ({ magnify }) => (
    <Dock floating={false} magnify={magnify} label="Dock">
      <Dock.Item label="Home" active>
        <HomeIcon />
      </Dock.Item>
      <Dock.Item label="Docs">
        <BookIcon />
      </Dock.Item>
      <Dock.Separator />
      <Dock.Item label="Search">
        <SearchIcon />
      </Dock.Item>
      <Dock.Item label="Settings">
        <SettingsIcon />
      </Dock.Item>
    </Dock>
  ),
});
