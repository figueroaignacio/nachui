'use client';

import { useCallback } from 'react';
import { GitHubIcon } from '@/components/common/github-icon';
import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MobileMenuPanel } from '@/features/navigation/components/mobile-menu';
import { Searcher } from '@/features/search/components/searcher';
import { useSearchStore } from '@/features/search/store/search-store';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

import { useMenuStore } from '@/features/navigation/store/menu-store';
import { GITHUB_REPO_URL } from '@/lib/domains';
import { focusRing } from '@/lib/styles';

type NavItem = { title: string; href: string };

function tabRoot(href: string) {
  return href.startsWith('/docs') ? href : `/${href.split('/')[1] ?? ''}`;
}

function findActiveTab(tabs: NavItem[], pathname: string) {
  let best: NavItem | undefined;
  for (const tab of tabs) {
    const root = tabRoot(tab.href);
    const matches = pathname === root || pathname.startsWith(`${root}/`);
    if (matches && (!best || root.length > tabRoot(best.href).length)) best = tab;
  }
  return best?.href;
}

const pill =
  'bg-popover text-popover-foreground pointer-events-auto flex h-12 items-center rounded-full shadow-md';

const roundButton =
  'text-muted-foreground hover:text-foreground hover:bg-hover inline-flex size-11 items-center justify-center rounded-full transition-colors sm:size-9';

export function SiteHeader() {
  const t = useTranslations('ui');
  const pathname = usePathname();
  const openChat = useChatStore((state) => state.openChat);
  const ask = useCallback(
    (question: string) => {
      openChat();
      if (question) void useChatStore.getState().sendMessage(question);
    },
    [openChat],
  );

  const menuOpen = useMenuStore((state) => state.isOpen);
  const setMenuOpen = useMenuStore((state) => state.setIsOpen);
  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);
  const searchOpen = useSearchStore((state) => state.isOpen);
  const setSearchOpen = useSearchStore((state) => state.setIsOpen);

  const tabs = t.raw('header.tabs') as NavItem[];
  const activeTab = findActiveTab(tabs, pathname);

  return (
    <>
      <header data-site-header className="site-header pointer-events-none sticky top-0 z-40">
        <div className="page-frame-outer">
          <div className="page-frame">
            <div className="flex h-(--site-header-height) items-center justify-center">
              <div className={cn(pill, 'ps-3 pe-1 sm:pe-1.5')}>
                <Link
                  href="/"
                  aria-label={t('header.homeLink')}
                  className={cn(
                    'me-1 inline-flex h-11 items-center rounded-full pe-2 sm:me-2',
                    focusRing,
                  )}
                >
                  <Logo size={24} className="sm:hidden" />
                  <Logo withText size={20} className="hidden sm:block" />
                </Link>

                <nav aria-label={t('header.sections')} className="flex items-center">
                  {tabs.map((tab) => {
                    const active = tab.href === activeTab;
                    return (
                      <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex h-11 items-center rounded-full px-2.5 text-sm whitespace-nowrap transition-colors sm:h-9 sm:px-3.5',
                          focusRing,
                          active
                            ? 'bg-selected text-accent-foreground font-medium'
                            : 'text-muted-foreground hover:text-foreground hover:bg-hover',
                        )}
                      >
                        {tab.title}
                      </Link>
                    );
                  })}
                </nav>

                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('header.github')}
                  className={cn(roundButton, focusRing, 'sm:ms-0.5')}
                >
                  <GitHubIcon size={16} />
                </a>
                <ThemeToggle className={roundButton} />
              </div>
            </div>
          </div>
        </div>
      </header>
      <Searcher open={searchOpen} onOpenChange={setSearchOpen} onAsk={ask} />
      <MobileMenuPanel open={menuOpen} onClose={closeMenu} />
    </>
  );
}
