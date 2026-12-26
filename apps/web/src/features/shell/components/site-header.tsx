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
            <div className="site-header-row pointer-events-auto mx-auto flex h-(--site-header-height) w-full max-w-[36rem] items-center justify-between">
              <Link
                href="/"
                aria-label={t('header.homeLink')}
                className={cn('inline-flex h-11 items-center rounded-md', focusRing)}
              >
                <Logo size={26} className="sm:hidden" />
                <Logo withText size={20} className="hidden sm:block" />
              </Link>

              <div className="-me-3.5 flex items-center sm:-me-2.5 sm:gap-2">
                <nav aria-label={t('header.sections')} className="flex items-center sm:gap-1">
                  {tabs.map((tab) => {
                    const active = tab.href === activeTab;
                    return (
                      <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'hover:text-foreground flex h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-colors sm:h-9 sm:px-3',
                          focusRing,
                          active ? 'text-foreground' : 'text-muted-foreground',
                        )}
                      >
                        {tab.title}
                      </Link>
                    );
                  })}
                </nav>

                <div className="flex items-center">
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t('header.github')}
                    className={cn(roundButton, focusRing)}
                  >
                    <GitHubIcon size={16} />
                  </a>
                  <ThemeToggle className={roundButton} />
                </div>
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
