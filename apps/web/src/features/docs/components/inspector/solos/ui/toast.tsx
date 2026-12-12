'use client';

import { Button } from '@repo/ui/components/button';
import { Toast, useToast } from '@repo/ui/components/toast';
import * as React from 'react';

import { choice, defineSolo } from '../define';
import { SoloFrame } from '../overlay-frame';

type ToastVariant = 'default' | 'success' | 'error' | 'info' | 'warning';

function ShowToast({ variant }: { variant: ToastVariant }) {
  const { toast, dismiss } = useToast();

  React.useEffect(() => {
    const id = toast({
      title: 'Invitation sent',
      description: 'Lucia gets access once she accepts.',
      variant,
      duration: Number.POSITIVE_INFINITY,
    });
    return () => dismiss(id);
  }, [toast, dismiss, variant]);

  return (
    <Button
      variant="outline"
      onClick={() =>
        toast({
          title: 'Invitation sent',
          description: 'Lucia gets access once she accepts.',
          variant,
        })
      }
    >
      Show toast
    </Button>
  );
}

export default defineSolo({
  name: 'Toast',
  scope: { Button, Toast },
  children: '…',
  controls: { variant: choice(['default', 'success', 'error', 'info', 'warning'], 'default') },
  render: ({ variant }) => (
    <SoloFrame>
      <Toast.Provider>
        <ShowToast variant={variant} />
      </Toast.Provider>
    </SoloFrame>
  ),
});
