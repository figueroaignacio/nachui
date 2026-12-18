'use client';

import { ScrollFade } from '@/shared/components/scroll-fade';
import { Input } from '@repo/ui/components/input';
import { ToggleGroup } from '@repo/ui/components/toggle-group';
import { SearchIcon } from '@repo/ui/icons/search';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { CatalogGroup } from '../lib/catalog';
import { CatalogTile } from './catalog-tile';
import { IconsTile } from './icons-tile';

const ICONS = 'icons';
const ALL = 'all';

interface CatalogBrowserProps {
  groups: CatalogGroup[];
  iconCount: number;
}

/**
 * The whole catalog on one page: a search field, one filter per family and a
 * grid of live tiles under each family heading.
 */
export function CatalogBrowser({ groups, iconCount }: CatalogBrowserProps) {
  const t = useTranslations('sections.catalog');
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<string>(ALL);

  const total = groups.reduce((sum, group) => sum + group.entries.length, 0) + iconCount;
  const normalized = query.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(normalized);

  const visibleGroups = groups
    .filter((group) => family === ALL || family === group.id)
    .map((group) => ({
      ...group,
      entries: group.entries.filter((entry) =>
        matches(`${entry.title} ${entry.description ?? ''}`),
      ),
    }))
    .filter((group) => group.entries.length > 0);
  const showIcons = (family === ALL || family === ICONS) && matches(t('filters.icons'));
  const isEmpty = visibleGroups.length === 0 && !showIcons;

  const filters = [
    { id: ALL, label: t('filters.all'), count: total },
    ...groups.map((group) => ({ id: group.id, label: group.title, count: group.entries.length })),
    { id: ICONS, label: t('filters.icons'), count: iconCount },
  ];

  return (
    <div className="mx-auto w-full max-w-[70rem] pt-10 pb-24 sm:pt-14 lg:pt-12">
      <h1 className="font-heading text-foreground text-3xl leading-[1.1] font-semibold tracking-[-0.03em] lg:text-4xl">
        {t('title')}
        <span aria-hidden="true" className="bg-brand ms-[0.05em] inline-block size-[0.16em]" />
      </h1>
      <p className="text-muted-strong mt-3 max-w-[52ch] text-lg leading-relaxed text-pretty md:text-xl">
        {t('description')}
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-72">
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search', { count: total })}
            aria-label={t('search', { count: total })}
            leftIcon={<SearchIcon size={15} />}
          />
        </div>
        <ScrollFade className="hide-scrollbar -mx-(--frame-pad) overflow-x-auto px-(--frame-pad) py-1 sm:mx-0 sm:px-0">
          <ToggleGroup
            type="single"
            size="lg"
            required
            value={family}
            onValueChange={(next) => {
              if (next) setFamily(next);
            }}
            aria-label={t('filterLabel')}
            className="w-max"
          >
            {filters.map((filter) => (
              <ToggleGroup.Item
                key={filter.id}
                value={filter.id}
                className="group gap-2 px-3.5 whitespace-nowrap"
              >
                {filter.label}
                <span className="text-muted-foreground group-data-[state=on]:text-foreground font-mono text-xs tabular-nums">
                  {filter.count}
                </span>
              </ToggleGroup.Item>
            ))}
          </ToggleGroup>
        </ScrollFade>
      </div>

      {visibleGroups.map((group) => (
        <section key={group.id} aria-labelledby={`catalog-${group.id}`} className="mt-12">
          <h2
            id={`catalog-${group.id}`}
            className="text-foreground flex items-baseline gap-2.5 text-lg font-medium"
          >
            {group.title}
            <span className="text-brand-text font-mono text-sm tabular-nums">
              {group.entries.length}
            </span>
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.entries.map((entry) => (
              <CatalogTile key={entry.href} entry={entry} />
            ))}
          </div>
        </section>
      ))}

      {showIcons && (
        <section aria-labelledby="catalog-icons" className="mt-12">
          <h2
            id="catalog-icons"
            className="text-foreground flex items-baseline gap-2.5 text-lg font-medium"
          >
            {t('filters.icons')}
            <span className="text-brand-text font-mono text-sm tabular-nums">{iconCount}</span>
          </h2>
          <IconsTile caption={t('iconsCaption')} className="mt-4" />
        </section>
      )}

      {isEmpty && (
        <p role="status" className="text-muted-foreground mt-12 text-sm">
          {t('noResults', { query: query.trim() })}
        </p>
      )}
    </div>
  );
}
