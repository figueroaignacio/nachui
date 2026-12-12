'use client';

import { Menubar } from '@repo/ui/components/menubar';

import { defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Menubar',
  scope: { Menubar },
  children: '…',
  controls: { open: state() },
  render: ({ open }, set) => (
    <SoloFrame className="h-80 w-[30rem] items-start pt-10">
      <Menubar
        aria-label="Editor"
        value={open ? 'file' : ''}
        onValueChange={(value) => set('open', value !== '')}
      >
        <Menubar.Menu value="file">
          <Menubar.Trigger>File</Menubar.Trigger>
          <Menubar.Content>
            <Menubar.Item shortcut="⌘N">New file</Menubar.Item>
            <Menubar.Item shortcut="⌘S">Save</Menubar.Item>
            <Menubar.Separator />
            <Menubar.Item shortcut="⌘P">Print</Menubar.Item>
          </Menubar.Content>
        </Menubar.Menu>
        <Menubar.Menu value="edit">
          <Menubar.Trigger>Edit</Menubar.Trigger>
          <Menubar.Content>
            <Menubar.Item shortcut="⌘Z">Undo</Menubar.Item>
            <Menubar.Item shortcut="⇧⌘Z">Redo</Menubar.Item>
          </Menubar.Content>
        </Menubar.Menu>
      </Menubar>
    </SoloFrame>
  ),
});
