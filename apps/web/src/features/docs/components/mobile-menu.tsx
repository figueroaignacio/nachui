'use client';

import { ScrollFade } from '@/shared/components/scroll-fade';
import { NavBadge } from '@/components/common/nav-badge';
import { Link, usePathname } from '@/i18n/navigation';
import { useDocsSections } from '@/hooks/use-docs-sections';
import type { Navigation } from '@/lib/definitions';
import { isHiddenProductLink } from '@/lib/hidden-product-links';
import { Drawer } from '@repo/ui/components/drawer';
import { Typography } from '@repo/ui/components/typography';
import { SparklesIcon } from '@repo/ui/icons/sparkles';
import { cn } from '@repo/ui/lib/cn';
import { useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildSectionFilters,
  revealActiveLink,
  scrollToSection,
  sectionAtScroll,
  sectionOf,
} from '../lib/section-filters';
import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { GitHubIcon } from '@/components/common/github-icon';
import { useChatStore } from '@/features/chat/store/chat-store';
import { GITHUB_REPO_URL } from '@/lib/domains';
import { ThemeToggle } from '@/components/common/theme-toggle';

const SPY_LOCK_MS = 800;

type MobileMenuPanelProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileMenuPanel({ open: isMenuOpen, onClose }: MobileMenuPanelProps) {
  const t = useTranslations();
  const openChat = useChatStore((state) => state.openChat);
  const pathname = usePathname();

  const docsNavigation = useDocsSections();
  const navigation = t.raw('ui.navigation') as Navigation[];
  const elementsMenuItems = t.raw('ui.elementsMenu.items') as Navigation[];
  const resourcesMenu = {
    label: t('ui.resourcesMenu.label'),
    items: t.raw('ui.resourcesMenu.items') as Navigation[],
  };
  const docsHrefs = new Set(
    docsNavigation.flatMap((section) => section.items.map((item) => item.href)),
  );
  const isExtraLink = (item: Navigation) =>
    !isHiddenProductLink(item.href) && !docsHrefs.has(item.href);
  const menuLinks = [...elementsMenuItems, ...navigation].filter(isExtraLink);
  const resourceLinks = resourcesMenu.items.filter(isExtraLink);

  const contentRef = useRef<HTMLDivElement>(null);
  const getScroller = () =>
    contentRef.current?.querySelector<HTMLElement>('[data-drawer-body]') ?? null;
  const anchorBarRef = useRef<HTMLDivElement>(null);
  const spyLockedUntil = useRef(0);
  const toggleMenu = onClose;
  const shouldReduceMotion = useReducedMotion();

  const currentSection = sectionOf(docsNavigation, pathname);
  const [anchor, setAnchor] = useState(currentSection);
  const openPath = isMenuOpen ? pathname : null;
  const [syncedPath, setSyncedPath] = useState(openPath);

  if (syncedPath !== openPath) {
    setSyncedPath(openPath);
    if (openPath !== null) setAnchor(currentSection);
  }
  const anchors = buildSectionFilters(docsNavigation, t('docs.sidebar.all')).slice(1);

  const jumpTo = useCallback((id: string, behavior: ScrollBehavior) => {
    setAnchor(id);
    const container = getScroller();
    if (!container) return;
    spyLockedUntil.current = performance.now() + SPY_LOCK_MS;
    scrollToSection(container, id, behavior, anchorBarRef.current?.offsetHeight ?? 0);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const container = getScroller();
    if (!container) return;
    spyLockedUntil.current = performance.now() + SPY_LOCK_MS;
    const barHeight = anchorBarRef.current?.offsetHeight ?? 0;
    if (!revealActiveLink(container, barHeight)) {
      scrollToSection(container, currentSection, 'instant', barHeight);
    }
  }, [isMenuOpen, currentSection, pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const container = getScroller();
    if (!container) return;
    const onScroll = () => {
      if (performance.now() < spyLockedUntil.current) return;
      const section = sectionAtScroll(container, anchorBarRef.current?.offsetHeight ?? 0);
      if (section) setAnchor(section);
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [isMenuOpen]);

  return (
    <Drawer open={isMenuOpen} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Content
        ref={contentRef}
        id="mobile-menu"
        closeLabel={t('ui.header.close')}
        handleLabel={t('ui.header.sheetResize')}
        className="h-[85svh] sm:mx-auto sm:max-w-md"
      >
        <Drawer.Header className="mb-3">
          <Drawer.Title className="text-[15px]">{t('ui.header.menu')}</Drawer.Title>
        </Drawer.Header>
        <div className="bg-popover border-rule sticky top-0 z-10 -mx-5 mb-4 border-b pt-1 pb-3">
          <ScrollFade
            ref={anchorBarRef}
            className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto px-5"
            role="group"
            aria-label={t('docs.sidebar.filterLabel')}
          >
            {anchors.map(({ id, label }) => {
              const isActive = id === anchor;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => jumpTo(id, shouldReduceMotion ? 'instant' : 'smooth')}
                  className={cn(
                    'focus-visible:ring-ring flex h-11 shrink-0 items-center rounded-md border px-3.5 text-sm whitespace-nowrap focus-visible:ring-2 focus-visible:outline-none',
                    isActive
                      ? 'bg-muted border-muted text-foreground font-medium'
                      : 'border-border text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </ScrollFade>
        </div>
        {menuLinks.length > 0 && (
          <div className="mb-8">
            <Typography className="text-muted-foreground mb-2 px-2.5 text-xs">
              {t('ui.header.menu')}
            </Typography>
            <ul>
              {menuLinks.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={toggleMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-md px-2.5 text-[15px] transition-colors focus-visible:ring-2 focus-visible:outline-none',
                        isActive
                          ? 'bg-brand-soft text-brand-text font-medium'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {item.title}
                      <NavBadge badge={item.badge} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {resourceLinks.length > 0 && (
          <div className="mb-8">
            <Typography className="text-muted-foreground mb-2 px-2.5 text-xs">
              {resourcesMenu.label}
            </Typography>
            <ul>
              {resourceLinks.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={toggleMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-md px-2.5 text-[15px] transition-colors focus-visible:ring-2 focus-visible:outline-none',
                        isActive
                          ? 'bg-brand-soft text-brand-text font-medium'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {docsNavigation.map((section, sectionIndex) => (
          <div key={sectionIndex} data-section={section.id} className="mb-8 last:mb-0">
            <Typography className="text-muted-foreground mb-2 flex items-center gap-1.5 px-2.5 text-xs">
              {(() => {
                const Icon = anchors.find((entry) => entry.id === section.id)?.Icon;
                return Icon ? <Icon size={12} /> : null;
              })()}
              {section.title}
            </Typography>
            <ul>
              {section.items.map((item, itemIndex) => {
                const isActive = pathname === item.href;

                return (
                  <li key={itemIndex}>
                    <Link
                      href={item.href}
                      onClick={toggleMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-md px-2.5 text-[15px] transition-colors focus-visible:ring-2 focus-visible:outline-none',
                        isActive
                          ? 'bg-brand-soft text-brand-text font-medium'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {item.title}
                      <NavBadge badge={item.badge} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <Drawer.Footer className="gap-1">
          <ThemeToggle />
          <LocaleSwitcher />
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t('ui.header.github')}
            className="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring inline-flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
          >
            <GitHubIcon size={16} />
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              openChat();
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring ring-offset-background ms-auto inline-flex h-11 items-center gap-1.5 rounded-md px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <SparklesIcon size={14} aria-hidden="true" />
            {t('ui.header.ask')}
          </button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  );
}
