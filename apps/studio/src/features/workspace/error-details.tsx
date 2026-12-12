'use client';

import * as React from 'react';
import { COPY } from '@/lib/copy';

/** The raw diagnostic, kept behind a toggle so the plain summary reads first. */
export function ErrorDetails({ details }: { details: string }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="focus-visible:ring-ring rounded-sm text-xs font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
      >
        {open ? COPY.versionError.hideDetails : COPY.versionError.showDetails}
      </button>
      <pre
        id={id}
        hidden={!open}
        className="bg-muted max-h-48 w-full overflow-auto rounded-sm p-2 font-mono text-xs whitespace-pre-wrap"
      >
        {details}
      </pre>
    </div>
  );
}
