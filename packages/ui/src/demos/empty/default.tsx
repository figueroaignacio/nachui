'use client';

import * as React from 'react';
import { Button } from '../../components/button';
import { Empty } from '../../components/empty';
import { FolderIcon } from '../../icons/folder';

export function Default() {
  const [created, setCreated] = React.useState(false);

  return (
    <Empty filled={created} className="max-w-lg">
      <Empty.Header>
        <Empty.Media variant="icon">
          <FolderIcon size={24} />
        </Empty.Media>
        <Empty.Title>{created ? '1 project' : 'No projects yet'}</Empty.Title>
        <Empty.Description>
          {created
            ? 'Checkout redesign is ready. Invite your team or open it now.'
            : 'Projects keep deploys, logs and people together. Create your first one to get started.'}
        </Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <Button size="sm" onClick={() => setCreated(!created)}>
          {created ? 'Empty it again' : 'Create project'}
        </Button>
        <Button size="sm" variant="outline">
          Import
        </Button>
      </Empty.Content>
    </Empty>
  );
}
