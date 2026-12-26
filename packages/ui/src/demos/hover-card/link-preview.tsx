'use client';

import { HoverCard } from '../../components/hover-card';

export function LinkPreview() {
  return (
    <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
      The incident started after the{' '}
      <HoverCard openDelay={200}>
        <HoverCard.Trigger asChild>
          <a
            href="#release-v2-24-0"
            className="text-foreground font-medium underline underline-offset-4"
          >
            v2.24.0 release
          </a>
        </HoverCard.Trigger>
        <HoverCard.Content side="top" align="start">
          <p className="font-medium">Release v2.24.0</p>
          <p className="text-muted-foreground mt-1 leading-relaxed">
            Connection pooling for the EU region, new webhook retries, and 14 fixes.
          </p>
          <p className="text-muted-foreground mt-3 text-xs">github.com/northwind/api</p>
        </HoverCard.Content>
      </HoverCard>{' '}
      rolled out to the EU region, and was resolved by rolling back the pooling change.
    </p>
  );
}
