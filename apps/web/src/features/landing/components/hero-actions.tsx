'use client';

import { buttonVariants } from '@nachui/ui/components/button';
import { ArrowRightIcon } from '@nachui/ui/icons/arrow-right';
import { cn } from '@nachui/ui/lib/cn';

import { Link } from '@/i18n/navigation';

interface HeroActionsProps {
  start: string;
  browse: string;
}

export function HeroActions({ start, browse }: HeroActionsProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link
        href="/docs"
        className={cn(buttonVariants(), 'h-11 px-4.5 text-[15px] md:h-10 md:text-sm')}
      >
        {start}
        <ArrowRightIcon size={15} aria-hidden="true" className="rtl:-scale-x-100" />
      </Link>
      <Link
        href="/docs/elements/ui"
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-[15px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none md:text-sm"
      >
        {browse}
      </Link>
    </div>
  );
}
