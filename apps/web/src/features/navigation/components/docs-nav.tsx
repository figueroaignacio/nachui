'use client';

import { Link, usePathname } from '@/i18n/navigation';
import type { DocBadge, DocItem } from '@/lib/definitions';
import { ScrollFade } from '@/components/scroll-fade';
import { Button } from '@nachui/ui/components/button';
import { Input } from '@nachui/ui/components/input';
import { ChevronLeftIcon } from '@nachui/ui/icons/chevron-left';
import { ChevronRightIcon } from '@nachui/ui/icons/chevron-right';
import { SearchIcon } from '@nachui/ui/icons/search';
import { XIcon } from '@nachui/ui/icons/x';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDocsTree } from '../hooks/use-docs-tree';
import { findGroup, flattenDocsTree, type DocsGroup } from '../lib/docs-tree';
import { revealActiveLink } from '../lib/reveal-active-link';
import { searchItems } from '@/features/search/lib/search-items';
import { focusRingInset } from '@/lib/styles';

const ELEMENT_GROUPS = ['ai', 'ui', 'layout'];

export const docsRow = cn(
  'flex w-full items-center gap-2.5 rounded-md px-3 text-start transition-colors',
  focusRingInset,
);

const ROW_SIZE = { desk: 'h-8 text-sm', touch: 'h-11 text-base' };

const FOLDER_TAB =
  "relative w-[calc(100%+1.375rem+1px)] rounded-e-none border border-e-0 border-(--tab-line) bg-page ps-[calc(0.75rem-1px)] pe-[calc(2.125rem+1px)] [--tab-curve:transparent_6.75px,var(--tab-line)_7.25px_7.75px,var(--page)_8.25px] [--tab-line:color-mix(in_oklab,var(--foreground)_16%,var(--page))] before:pointer-events-none before:absolute before:end-px before:bottom-full before:size-2 before:bg-[radial-gradient(circle_at_0_0,var(--tab-curve))] before:content-[''] after:pointer-events-none after:absolute after:end-px after:top-full after:size-2 after:bg-[radial-gradient(circle_at_0_100%,var(--tab-curve))] after:content-[''] rtl:before:-scale-x-100 rtl:after:-scale-x-100";

const SHAPE = {
  desk: {
    nav: '-me-[calc(1.375rem+1px)] -mt-2',
    gutter: 'pe-[calc(1.375rem+1px)] pt-2',
    pages: '-mt-1',
    active: FOLDER_TAB,
  },
  touch: { nav: '', gutter: '', pages: '', active: 'bg-selected' },
};

const list = 'hide-scrollbar overflow-y-auto overscroll-contain scroll-auto pb-10';

const pane =
  'relative min-w-0 shrink-0 basis-full inert:invisible inert:transition-[visibility] inert:duration-(--slide) motion-reduce:inert:transition-none';

interface DocsNavProps {
  size?: keyof typeof ROW_SIZE;
  extraLinks?: DocItem[];
  onNavigate?: () => void;
  className?: string;
}

interface View {
  group: DocsGroup['id'] | undefined;
  isOpen: boolean;
  slides: boolean;
}

export function DocsNav({ size = 'desk', extraLinks = [], onNavigate, className }: DocsNavProps) {
  const t = useTranslations('docs');
  const tHeader = useTranslations('ui.header');
  const tSearch = useTranslations('components.searcher');
  const pathname = usePathname();
  const tree = useDocsTree();
  const current = findGroup(tree, pathname);

  const [query, setQuery] = useState('');
  const [renderedPath, setRenderedPath] = useState(pathname);
  const [view, setView] = useState<View>({
    group: current?.id ?? tree.groups[0]?.id,
    isOpen: current !== undefined,
    slides: false,
  });

  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setQuery('');
    setView({
      group: current?.id ?? view.group,
      isOpen: current !== undefined,
      slides: query === '',
    });
  }

  const fieldRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const focusAfterSlide = useRef(false);

  const group = tree.groups.find((candidate) => candidate.id === view.group);
  const pages = useMemo(() => flattenDocsTree(tree), [tree]);
  const results = useMemo(() => searchItems(pages, query.trim()), [pages, query]);
  const isSearching = query.trim() !== '';

  useLayoutEffect(() => {
    if (rootRef.current) revealActiveLink(rootRef.current);
    if (pagesRef.current) revealActiveLink(pagesRef.current);
  }, [view.group, pathname]);

  useLayoutEffect(() => {
    if (!focusAfterSlide.current) return;
    focusAfterSlide.current = false;
    const target = view.isOpen
      ? backRef.current
      : rootRef.current?.querySelector<HTMLElement>(`[data-group="${view.group}"]`);
    target?.focus({ preventScroll: true });
  }, [view]);

  const slideTo = (next: Pick<View, 'group' | 'isOpen'>) => {
    focusAfterSlide.current = true;
    setView({ ...next, slides: true });
  };

  const clear = () => {
    setQuery('');
    fieldRef.current?.focus();
  };

  const handleFieldKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      setQuery('');
    }
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      resultsRef.current?.querySelector('a')?.click();
    }
  };

  const row = cn(docsRow, ROW_SIZE[size]);
  const shape = SHAPE[size];
  const scroller = cn(list, shape.gutter);
  const follow = (href: string) => () => {
    if (href === pathname) setQuery('');
    onNavigate?.();
  };
  const renderLink = (item: DocItem, detail?: string) => (
    <DocsNavLink
      key={item.href}
      item={item}
      detail={detail}
      isActive={item.href === pathname}
      onClick={follow(item.href)}
      className={row}
      activeClassName={shape.active}
    />
  );
  const renderGroup = (entry: DocsGroup) => (
    <li key={entry.id}>
      <button
        type="button"
        data-group={entry.id}
        aria-current={entry.id === current?.id ? 'true' : undefined}
        onClick={() => slideTo({ group: entry.id, isOpen: true })}
        className={cn(row, 'text-foreground hover:bg-hover cursor-pointer')}
      >
        <span className="min-w-0 flex-1 truncate">{entry.title}</span>
        {entry.id === current?.id && (
          <span aria-hidden="true" className="bg-brand-text size-1.5 shrink-0 rounded-full" />
        )}
        <ChevronRightIcon
          size={16}
          aria-hidden="true"
          className="text-muted-foreground shrink-0 rtl:-scale-x-100"
        />
      </button>
    </li>
  );

  const elements = tree.groups.filter((entry) => ELEMENT_GROUPS.includes(entry.id));
  const guides = tree.groups.filter((entry) => !ELEMENT_GROUPS.includes(entry.id));

  return (
    <div className={cn('flex min-h-0 flex-col gap-3', className)}>
      <div className="relative shrink-0">
        <Input
          ref={fieldRef}
          type="text"
          enterKeyHint="go"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleFieldKeyDown}
          placeholder={t('sidebar.filter')}
          aria-label={t('sidebar.filter')}
          leftIcon={<SearchIcon size={16} />}
          className={cn(
            'ps-9.5',
            size === 'touch' ? 'h-11 pe-11 text-base md:text-base' : 'pe-9 md:text-sm',
          )}
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={tSearch('clear')}
            onClick={clear}
            className={cn(
              'text-muted-foreground hover:text-foreground absolute end-0 top-0',
              size === 'touch' ? 'size-11' : 'size-9',
            )}
          >
            <XIcon size={16} aria-hidden="true" />
          </Button>
        )}
      </div>

      <nav
        aria-label={tHeader('docs')}
        className={cn('relative min-h-0 flex-1 overflow-clip', shape.nav)}
      >
        <div
          data-slides={view.slides}
          className={cn(
            'absolute inset-0 flex [--slide:0ms] data-[slides=true]:[--slide:280ms]',
            'transition-[translate] duration-(--slide) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            view.isOpen && '-translate-x-full rtl:translate-x-full',
            isSearching && 'invisible',
          )}
        >
          <div inert={view.isOpen} className={pane}>
            <ScrollFade ref={rootRef} axis="y" data-docs-list className={cn(scroller, 'h-full')}>
              <ul>
                {[...tree.links, ...extraLinks].map((item) => (
                  <li key={item.href}>{renderLink(item)}</li>
                ))}
              </ul>
              <ul className="mt-4">{elements.map(renderGroup)}</ul>
              <ul className="mt-4">{guides.map(renderGroup)}</ul>
            </ScrollFade>
          </div>

          <div inert={!view.isOpen} className={cn(pane, 'flex flex-col gap-1')}>
            <div className={cn('shrink-0', shape.gutter)}>
              <button
                ref={backRef}
                type="button"
                onClick={() => slideTo({ group: view.group, isOpen: false })}
                className={cn(
                  row,
                  'text-foreground hover:bg-hover cursor-pointer gap-2 ps-2 font-semibold',
                )}
              >
                <ChevronLeftIcon
                  size={16}
                  aria-hidden="true"
                  className="text-muted-foreground shrink-0 rtl:-scale-x-100"
                />
                <span className="min-w-0 flex-1 truncate">{group?.title}</span>
                <span className="sr-only">{t('sidebar.back')}</span>
              </button>
            </div>
            <ScrollFade
              key={view.group}
              ref={pagesRef}
              axis="y"
              data-docs-list
              className={cn(scroller, shape.pages, 'flex-1')}
            >
              <ul aria-label={group?.title}>
                {group?.items.map((item) => (
                  <li key={item.href}>{renderLink(item)}</li>
                ))}
              </ul>
            </ScrollFade>
          </div>
        </div>

        {isSearching && (
          <ScrollFade ref={resultsRef} axis="y" className={cn(scroller, 'absolute inset-0')}>
            <ul aria-label={tSearch('results')}>
              {results.map((item) => (
                <li key={item.href}>{renderLink(item, item.category)}</li>
              ))}
            </ul>
            <p role="status" className="text-muted-foreground px-3 py-2 text-sm leading-normal">
              {results.length === 0 && tSearch('noResults', { query: query.trim() })}
            </p>
          </ScrollFade>
        )}
      </nav>
    </div>
  );
}

interface DocsNavLinkProps {
  item: DocItem & { badge?: DocBadge };
  detail?: string;
  isActive: boolean;
  onClick: () => void;
  className: string;
  activeClassName: string;
}

function DocsNavLink({
  item,
  detail,
  isActive,
  onClick,
  className,
  activeClassName,
}: DocsNavLinkProps) {
  const tBadges = useTranslations('docs.badges');

  return (
    <Link
      href={item.href}
      target={item.target}
      rel={item.target ? 'noopener noreferrer' : undefined}
      aria-current={isActive ? 'page' : undefined}
      onClick={onClick}
      className={cn(
        className,
        isActive
          ? ['text-accent-foreground', activeClassName]
          : 'text-muted-foreground hover:text-foreground hover:bg-hover',
      )}
    >
      <span className="min-w-0 flex-1 truncate">{item.title}</span>
      {detail && <span className="text-muted-foreground shrink-0 text-[13px]">{detail}</span>}
      {item.badge && (
        <span className="text-brand-text shrink-0 text-[13px]">{tBadges(item.badge)}</span>
      )}
    </Link>
  );
}
