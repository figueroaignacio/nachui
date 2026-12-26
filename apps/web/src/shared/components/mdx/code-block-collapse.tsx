'use client';

import { ChevronDownIcon } from '@nachui/ui/icons/chevron-down';
import { cn } from '@nachui/ui/lib/cn';
import { useState } from 'react';

interface CodeBlockCollapseProps {
  expandLabel: string;
  collapseLabel: string;
  children: React.ReactNode;
}

export function CodeBlockCollapse({
  expandLabel,
  collapseLabel,
  children,
}: CodeBlockCollapseProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div
        className={cn(
          'transition-[max-height] duration-400 ease-out motion-reduce:transition-none',
          expanded ? 'max-h-128 overflow-y-auto' : 'max-h-47 overflow-y-hidden',
        )}
      >
        {children}
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="border-rule bg-hover/50 text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:ring-ring flex h-9 w-full items-center justify-center gap-1.5 border-t text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset pointer-coarse:h-11"
      >
        <ChevronDownIcon
          size={14}
          className={cn(
            'transition-transform motion-reduce:transition-none',
            expanded && 'rotate-180',
          )}
        />
        {expanded ? collapseLabel : expandLabel}
      </button>
    </>
  );
}
