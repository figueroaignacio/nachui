'use client';

import { NavBadge } from '@/components/common/nav-badge';
import { Link, usePathname } from '@/i18n/navigation';
import { Input } from '@nachui/ui/components/input';
import { SearchIcon } from '@nachui/ui/icons/search';
import { cn } from '@nachui/ui/lib/cn';
import { scrollFadeStyle, useScrollEdges } from '@nachui/ui/lib/scroll-hint';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { countGalleryExamples, getGalleryComponents, humanize } from '../lib/gallery-registry';
import { useDocsItems } from '../lib/use-docs-items';

const linkClassName = (isActive: boolean) =>
  cn(
    'flex items-center gap-2 rounded-md px-2.5 py-1 text-[13px] transition-colors',
    isActive
      ? 'bg-card text-foreground font-medium'
      : 'text-muted-foreground hover:text-foreground',
  );

export function GallerySidebar() {
  const t = useTranslations('sections.gallery');
  const pathname = usePathname();
  const docItems = useDocsItems();
  const [filter, setFilter] = useState('');

  const entries = getGalleryComponents()
    .map((entry) => {
      const doc = docItems.find((item) => item.href === entry.docsHref);
      return {
        slug: entry.slug,
        title: doc?.title ?? humanize(entry.slug),
        badge: doc?.badge,
        count: entry.examples.length,
      };
    })
    .filter((entry) => entry.title.toLowerCase().includes(filter.trim().toLowerCase()));

  const isIndex = pathname === '/components';

  const { track: trackNav, edges: navEdges } = useScrollEdges<HTMLElement>('y');

  return (
    <aside className="lg:border-r lg:pr-8">
      <nav
        ref={trackNav}
        style={scrollFadeStyle('y', navEdges)}
        aria-label={t('eyebrow')}
        className="hide-scrollbar sticky top-[calc(var(--site-header-height)+2.5rem)] hidden h-[calc(100vh-var(--site-header-height)-4.5rem)] shrink-0 overflow-y-scroll pb-20 transition-[top] duration-300 motion-reduce:transition-none lg:block"
      >
        <div className="mb-3">
          <Input
            size="sm"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={t('filter')}
            aria-label={t('filter')}
            leftIcon={<SearchIcon size={14} />}
          />
        </div>
        <ul>
          <li>
            <Link
              href="/components"
              aria-current={isIndex ? 'page' : undefined}
              className={linkClassName(isIndex)}
            >
              <span className="flex-1">{t('back')}</span>
              <span className="text-muted-foreground font-mono text-xs tabular-nums">
                {countGalleryExamples()}
              </span>
            </Link>
          </li>
          {entries.map((entry) => {
            const href = `/components/${entry.slug}`;
            const isActive = pathname === href;
            return (
              <li key={entry.slug}>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={linkClassName(isActive)}
                >
                  <span className="flex-1 truncate">{entry.title}</span>
                  <NavBadge badge={entry.badge} />
                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                    {entry.count}
                  </span>
                </Link>
              </li>
            );
          })}
          {entries.length === 0 && (
            <li className="text-muted-foreground px-2.5 py-1.5 text-sm">
              {t('noResults', { query: filter.trim() })}
            </li>
          )}
        </ul>
      </nav>
    </aside>
  );
}
