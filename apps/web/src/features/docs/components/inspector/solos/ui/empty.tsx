'use client';

import { Empty } from '@repo/ui/components/empty';
import { Button } from '@repo/ui/components/button';
import { FolderIcon } from '@repo/ui/icons/folder';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Empty',
  scope: { Empty, Button, FolderIcon },
  children: '…',
  controls: { variant: choice(['default', 'outline', 'card'], 'default') },
  render: ({ variant }) => (
    <Empty variant={variant} className="max-w-md">
      <Empty.Header>
        <Empty.Media variant="icon">
          <FolderIcon size={24} />
        </Empty.Media>
        <Empty.Title>No projects yet</Empty.Title>
        <Empty.Description>Create your first project to get started.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <Button size="sm">Create project</Button>
      </Empty.Content>
    </Empty>
  ),
});
