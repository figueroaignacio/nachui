'use client';

import { Sidebar } from '@repo/ui/components/sidebar';
import { HomeIcon } from '@repo/ui/icons/home';
import { FolderIcon } from '@repo/ui/icons/folder';
import { SettingsIcon } from '@repo/ui/icons/settings';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Sidebar',
  scope: { Sidebar, HomeIcon, FolderIcon, SettingsIcon },
  children: '…',
  controls: {
    variant: choice(['sidebar', 'floating', 'inset'], 'sidebar'),
    side: choice(['start', 'end'], 'start'),
    collapsible: choice(['offcanvas', 'icon', 'none'], 'icon'),
  },
  render: ({ variant, side, collapsible }) => (
    <div className="bg-card h-96 w-[36rem] overflow-hidden rounded-lg shadow-sm">
      <Sidebar.Provider className="h-full min-h-0">
        <Sidebar label="Workspace" variant={variant} side={side} collapsible={collapsible}>
          <Sidebar.Content>
            <Sidebar.Group label="Platform">
              <Sidebar.Menu>
                <Sidebar.Item href="#home" icon={<HomeIcon />}>
                  Home
                </Sidebar.Item>
                <Sidebar.Item href="#projects" icon={<FolderIcon />} active>
                  Projects
                </Sidebar.Item>
                <Sidebar.Item href="#settings" icon={<SettingsIcon />}>
                  Settings
                </Sidebar.Item>
              </Sidebar.Menu>
            </Sidebar.Group>
          </Sidebar.Content>
        </Sidebar>
        <Sidebar.Inset as="div">
          <div className="flex items-center gap-2 p-3">
            <Sidebar.Trigger />
            <span className="text-sm font-medium">Projects</span>
          </div>
        </Sidebar.Inset>
      </Sidebar.Provider>
    </div>
  ),
});
