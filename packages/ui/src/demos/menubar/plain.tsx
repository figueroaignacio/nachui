'use client';

import { Menubar } from '../../components/menubar';

export function Plain() {
  return (
    <Menubar variant="plain" aria-label="Image editor">
      <Menubar.Menu>
        <Menubar.Trigger>Image</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>Crop</Menubar.Item>
          <Menubar.Sub>
            <Menubar.SubTrigger>Rotate</Menubar.SubTrigger>
            <Menubar.SubContent>
              <Menubar.Item>90° left</Menubar.Item>
              <Menubar.Item>90° right</Menubar.Item>
            </Menubar.SubContent>
          </Menubar.Sub>
          <Menubar.Separator />
          <Menubar.Item shortcut="⌘E">Export</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
      <Menubar.Menu>
        <Menubar.Trigger>Layer</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>Duplicate</Menubar.Item>
          <Menubar.Item variant="destructive">Delete</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar>
  );
}
