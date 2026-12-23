import { useEffect, useRef } from 'react';

import { cn } from '@nachui/ui/lib/cn';

import { ScrollFade } from '@/components/scroll-fade';
import { Link } from '@/i18n/navigation';
import type { SearchResultItem } from '@/lib/definitions';

interface SearchResultsProps {
  results: SearchResultItem[];
  selectedIndex: number;
  onHighlight: (index: number) => void;
  onNavigate: () => void;
  listboxId: string;
  optionId: (index: number) => string;
  label: string;
}

export function SearchResults({
  results,
  selectedIndex,
  onHighlight,
  onNavigate,
  listboxId,
  optionId,
  label,
}: SearchResultsProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollerRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, results]);

  return (
    <ScrollFade
      ref={scrollerRef}
      axis="y"
      id={listboxId}
      role="listbox"
      aria-label={label}
      className="hide-scrollbar mt-1 max-h-[min(19.5rem,45dvh)] overflow-y-auto overscroll-contain md:max-h-[17rem]"
    >
      {results.map((item, index) => {
        const isActive = index === selectedIndex;
        return (
          <Link
            key={`${item.category}:${item.href}`}
            id={optionId(index)}
            role="option"
            aria-selected={isActive}
            tabIndex={-1}
            href={item.href}
            onClick={onNavigate}
            onPointerMove={() => onHighlight(index)}
            className={cn(
              'flex h-12 items-center gap-3 rounded-md px-3.5 text-base md:h-10.5 md:text-[15px]',
              isActive ? 'bg-hover text-foreground' : 'text-muted-foreground',
            )}
          >
            <span className="min-w-0 flex-1 truncate">{item.title}</span>
            <span className="text-muted-foreground shrink-0 text-[13px]">{item.category}</span>
          </Link>
        );
      })}
    </ScrollFade>
  );
}
