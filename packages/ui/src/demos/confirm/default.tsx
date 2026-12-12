'use client';

import { useState } from 'react';
import { Confirm } from '../../hybrids/confirm';
import { TrashIcon } from '../../icons/trash';

export function Default() {
  const [result, setResult] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Confirm
        title="Delete northwind-web?"
        description="The repository, its deployments and every environment variable go with it. This cannot be undone."
        icon={<TrashIcon size={16} />}
        variant="destructive"
        confirmText="Delete project"
        onConfirm={() =>
          new Promise<void>((resolve) => {
            setTimeout(() => {
              setResult('Deleted.');
              resolve();
            }, 900);
          })
        }
        onCancel={() => setResult('Kept it.')}
      >
        <Confirm.Trigger className="bg-card hover:bg-muted rounded-md px-3 py-1.5 text-sm shadow-sm transition-colors">
          Delete project
        </Confirm.Trigger>
      </Confirm>
      {result && <p className="text-muted-foreground text-xs">{result}</p>}
    </div>
  );
}
