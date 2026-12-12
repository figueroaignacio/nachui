'use client';

import { Confirm } from '@repo/ui/hybrids/confirm';

import { choice, defineSolo, state } from '../define';
import { SoloFrame } from '../overlay-frame';

export default defineSolo({
  name: 'Confirm',
  scope: { Confirm },
  children: '…',
  controls: { open: state(), variant: choice(['default', 'destructive'], 'destructive') },
  render: ({ open, variant }, set) => (
    <SoloFrame>
      <Confirm
        title="Delete project"
        description="The repository and its deployments go with it. This cannot be undone."
        variant={variant}
        confirmText="Delete project"
        open={open}
        onOpenChange={(next) => set('open', next)}
        onConfirm={() => {}}
      >
        <Confirm.Trigger className="bg-card hover:bg-muted rounded-md px-3 py-1.5 text-sm shadow-sm transition-colors">
          Delete project
        </Confirm.Trigger>
      </Confirm>
    </SoloFrame>
  ),
});
