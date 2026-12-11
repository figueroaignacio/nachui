'use client';

import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useChatStore } from '@/features/chat/store/chat-store';
import { OPEN_SEARCH_EVENT } from '@/features/shell/components/site-header';
import { useModKeyLabel } from '@/hooks/use-kbd-shortcut';
import { Link, usePathname } from '@/i18n/navigation';
import type { DocItem } from '@/lib/definitions';
import { getDocsSections } from '@/lib/docs-navigation';
import { DropdownMenu } from '@repo/ui/components/dropdown-menu';
import { Kbd } from '@repo/ui/components/kbd';
import { ChevronsUpDownIcon } from '@repo/ui/icons/chevrons-up-down';
import { LayoutGridIcon } from '@repo/ui/icons/layout-grid';
import { SearchIcon } from '@repo/ui/icons/search';
import { SparklesIcon } from '@repo/ui/icons/sparkles';
import { cn } from '@repo/ui/lib/cn';
import { scrollFadeStyle, useScrollEdges } from '@repo/ui/lib/scroll-hint';
import { AnimatePresence } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import * as React from 'react';
import {
  ALL_SECTIONS,
  buildSectionFilters,
  revealActiveLink,
  sectionOf,
  sidebarGroups,
} from '../lib/section-filters';
import type { SidebarPreview as SidebarPreviewData } from '../lib/sidebar-previews';
import { SidebarPreview } from './sidebar-preview';

const PREVIEW_OPEN_DELAY = 350;
const PREVIEW_CLOSE_DELAY = 150;

const focusRing =
  'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset';
const iconButton = cn(
  'text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors',
  focusRing,
);
const control = cn(
  'flex h-9 w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 text-start text-sm transition-colors',
  focusRing,
);

interface SidebarProps {
  previews?: Record<string, SidebarPreviewData>;
}

interface HoveredItem {
  item: DocItem;
  preview: SidebarPreviewData;
  rect: DOMRect;
  edge: number;
}

export function Sidebar({ previews = {} }: SidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const [hovered, setHovered] = React.useState<HoveredItem | null>(null);
  const previewTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPreviewOpen = React.useRef(false);
  const navRef = React.useRef<HTMLElement>(null);
  const { track: trackNav, edges: navEdges } = useScrollEdges<HTMLElement>('y');
  const setNav = React.useCallback(
    (node: HTMLElement | null) => {
      navRef.current = node;
      trackNav(node);
    },
    [trackNav],
  );

  React.useEffect(() => {
    isPreviewOpen.current = hovered !== null;
  }, [hovered]);

  const clearPreviewTimer = React.useCallback(() => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = null;
  }, []);

  const showPreview = React.useCallback(
    (item: DocItem, rect: DOMRect) => {
      const preview = previews[item.href];
      const nav = navRef.current;
      clearPreviewTimer();
      if (!preview || !nav) {
        previewTimer.current = setTimeout(() => setHovered(null), PREVIEW_CLOSE_DELAY);
        return;
      }
      const next = { item, preview, rect, edge: nav.getBoundingClientRect().right };
      if (isPreviewOpen.current) {
        setHovered(next);
        return;
      }
      previewTimer.current = setTimeout(() => setHovered(next), PREVIEW_OPEN_DELAY);
    },
    [previews, clearPreviewTimer],
  );

  const hidePreview = React.useCallback(() => {
    clearPreviewTimer();
    previewTimer.current = setTimeout(() => setHovered(null), PREVIEW_CLOSE_DELAY);
  }, [clearPreviewTimer]);

  React.useEffect(() => clearPreviewTimer, [pathname, clearPreviewTimer]);

  const t = useTranslations('docs');
  const tHeader = useTranslations('ui.header');
  const tSearch = useTranslations('components.searcher');
  const tBadges = useTranslations('docs.badges');
  const modKey = useModKeyLabel();
  const openChat = useChatStore((state) => state.openChat);
  const [collapsed, setCollapsed] = React.useState(false);

  React.useEffect(() => {
    if (collapsed) document.body.dataset.docsSidebar = 'collapsed';
    else delete document.body.dataset.docsSidebar;
    return () => {
      delete document.body.dataset.docsSidebar;
    };
  }, [collapsed]);

  const toggleSidebar = () => setCollapsed((current) => !current);
  const docsNavigation = getDocsSections(t);
  const filters = buildSectionFilters(docsNavigation, t('sidebar.all'));

  const current = sectionOf(docsNavigation, pathname);
  const [filter, setFilter] = React.useState<string>(current);
  const [renderedPath, setRenderedPath] = React.useState(pathname);

  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    if (current !== ALL_SECTIONS) setFilter(current);
    setHovered(null);
  }

  const groups = sidebarGroups(docsNavigation, filter, locale);
  const activeFilter = filters.find((option) => option.id === filter) ?? filters[0];
  const countOf = (id: string) =>
    id === ALL_SECTIONS
      ? docsNavigation.reduce((total, section) => total + section.items.length, 0)
      : (docsNavigation.find((section) => section.id === id)?.items.length ?? 0);

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    if (!revealActiveLink(nav, 0, 0.85)) nav.scrollTo({ top: 0, behavior: 'instant' });
  }, [filter, pathname]);

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const close = () => {
      clearPreviewTimer();
      setHovered(null);
    };
    nav.addEventListener('scroll', close, { passive: true });
    return () => nav.removeEventListener('scroll', close);
  }, [clearPreviewTimer]);

  return (
    <aside className="hidden lg:block">
      <div
        data-sidebar-rail
        className="sticky top-[calc(var(--site-header-height)+2.5rem)] grid h-[calc(100vh-var(--site-header-height)-4.5rem)] gap-3"
      >
        <div data-sidebar-head className="flex flex-col gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={t('sidebar.toggle')}
              aria-expanded={!collapsed}
              onClick={toggleSidebar}
              className={cn(
                iconButton,
                'aria-[expanded=false]:bg-secondary aria-[expanded=false]:text-foreground aria-[expanded=false]:shadow-xs',
              )}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" className={cn(!collapsed && 'hidden')} />
                <path
                  d="M5 4h4v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                  fill="currentColor"
                  className={cn(collapsed && 'hidden')}
                />
              </svg>
            </button>
            <div data-sidebar-extra className="flex min-w-0 flex-1 items-center gap-1">
              <Link
                href="/"
                aria-label={tHeader('homeLink')}
                className="text-foreground focus-visible:ring-ring flex min-w-0 items-center rounded-sm ps-1.5 focus-visible:ring-2 focus-visible:outline-none"
              >
                <Logo withText size={18} />
              </Link>
              <Link
                href="/components"
                aria-label={t('sidebar.catalog')}
                title={t('sidebar.catalog')}
                aria-current={pathname === '/components' ? 'page' : undefined}
                className={cn(iconButton, 'aria-[current=page]:text-foreground ms-auto')}
              >
                <LayoutGridIcon size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div data-sidebar-extra className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
              className={cn(
                control,
                'border-border text-muted-foreground hover:text-foreground border pe-2',
              )}
            >
              <SearchIcon size={16} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{tSearch('placeholder')}</span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                <Kbd size="sm">{modKey}</Kbd>
                <Kbd size="sm">K</Kbd>
              </span>
            </button>

            <DropdownMenu>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label={`${t('sidebar.filterLabel')}: ${activeFilter?.label ?? ''}`}
                  className={cn(control, 'bg-secondary text-foreground pe-2 font-medium')}
                >
                  <span className="min-w-0 flex-1 truncate">{activeFilter?.label}</span>
                  <span className="text-muted-foreground font-mono text-xs font-normal tabular-nums">
                    {countOf(filter)}
                  </span>
                  <ChevronsUpDownIcon
                    size={16}
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content align="start" className="min-w-[17.5rem]">
                <DropdownMenu.Label className="tracking-normal normal-case">
                  {t('sidebar.filterLabel')}
                </DropdownMenu.Label>
                {filters.map((option) => (
                  <DropdownMenu.RadioItem
                    key={option.id}
                    checked={option.id === filter}
                    onCheckedChange={() => setFilter(option.id)}
                    className="gap-3"
                  >
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    <span className="text-muted-foreground font-mono text-xs tabular-nums">
                      {countOf(option.id)}
                    </span>
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu>
          </div>
        </div>

        <nav
          ref={setNav}
          data-sidebar-nav
          aria-label={activeFilter?.label}
          style={scrollFadeStyle('y', navEdges)}
          className="hide-scrollbar relative flex min-h-0 flex-col gap-2 overflow-y-scroll pb-6"
        >
          {groups.map((group) => {
            const labelId = `docs-sidebar-${group.id}`;
            return (
              <div key={group.id} data-section={group.id} className="flex flex-col gap-0.5">
                {group.label ? (
                  <span
                    id={labelId}
                    className={cn(
                      'text-muted-foreground flex h-6 items-end px-2.5 pb-1 text-xs',
                      filter === ALL_SECTIONS ? 'font-medium' : 'font-mono',
                    )}
                  >
                    {group.label}
                  </span>
                ) : null}
                <ul
                  aria-labelledby={group.label ? labelId : undefined}
                  className="flex flex-col gap-0.5"
                >
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          target={item.target}
                          rel={item.target ? 'noopener noreferrer' : undefined}
                          aria-current={isActive ? 'page' : undefined}
                          onPointerEnter={(event) => {
                            if (event.pointerType !== 'mouse') return;
                            showPreview(item, event.currentTarget.getBoundingClientRect());
                          }}
                          onPointerLeave={hidePreview}
                          onClick={() => {
                            clearPreviewTimer();
                            setHovered(null);
                          }}
                          className={cn(
                            'relative flex h-8 items-center gap-2 rounded-sm px-2.5 text-sm transition-colors',
                            focusRing,
                            isActive
                              ? 'bg-secondary text-foreground font-medium'
                              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                          )}
                        >
                          {isActive ? (
                            <span
                              aria-hidden="true"
                              className="bg-brand absolute start-0 top-2 h-4 w-[3px] rounded-full"
                            />
                          ) : null}
                          <span className="min-w-0 flex-1 truncate">{item.title}</span>
                          {item.badge ? (
                            <span className="bg-brand-soft text-brand-text inline-flex h-5 shrink-0 items-center rounded-full px-1.5 text-[11px] font-medium">
                              {tBadges(item.badge)}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div data-sidebar-extra data-sidebar-foot className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={openChat}
            className={cn(control, 'text-foreground hover:bg-accent min-w-0 flex-1')}
          >
            <SparklesIcon size={16} aria-hidden="true" />
            <span className="truncate">{tHeader('ask')}</span>
          </button>
          <ThemeToggle className="size-9 rounded-sm" />
          <LocaleSwitcher className="size-9 rounded-sm" />
        </div>
      </div>
      <AnimatePresence>
        {hovered && (
          <SidebarPreview
            key="sidebar-preview"
            preview={hovered.preview}
            badge={hovered.item.badge}
            anchor={hovered.rect}
            edge={hovered.edge}
            onPointerEnter={clearPreviewTimer}
            onPointerLeave={hidePreview}
          />
        )}
      </AnimatePresence>
    </aside>
  );
}
