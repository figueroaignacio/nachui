'use client';

import { useCallback } from 'react';
import { Logo } from '@/components/common/logo';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MobileMenuPanel } from '@/features/navigation/components/mobile-menu';
import { Searcher } from '@/features/search/components/searcher';
import { useSearchStore } from '@/features/search/store/search-store';
import { Link, usePathname } from '@/i18n/navigation';
import { Button } from '@nachui/ui/components/button';
import { MenuIcon } from '@nachui/ui/icons/menu';
import { SearchIcon } from '@nachui/ui/icons/search';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

import { useMenuStore } from '@/features/navigation/store/menu-store';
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
  'text-muted-foreground hover:text-foreground hover:bg-hover inline-flex size-11 items-center justify-center rounded-full transition-colors';

export function SiteHeader() {
  const t = useTranslations('ui');
  const tSearch = useTranslations('components.searcher');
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
  const toggleMenu = useMenuStore((state) => state.toggle);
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
              <div className={cn(pill, 'w-full ps-3 pe-1 sm:max-w-md lg:w-auto lg:max-w-none')}>
                <Link
                  href="/"
                  aria-label={t('header.homeLink')}
                  className={cn(
                    'me-auto inline-flex h-11 items-center rounded-full pe-2 lg:me-2',
                    focusRing,
                  )}
                >
                  <Logo withText size={20} />
                </Link>

                <nav aria-label={t('header.sections')} className="hidden items-center lg:flex">
                  {tabs.map((tab) => {
                    const active = tab.href === activeTab;
                    return (
                      <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex h-9 items-center rounded-full px-3.5 text-sm whitespace-nowrap transition-colors',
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

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={tSearch('label')}
                  aria-haspopup="dialog"
                  aria-keyshortcuts="Control+K Meta+K"
                  onClick={() => setSearchOpen(true)}
                  className={cn(roundButton, 'lg:ms-0.5 lg:size-9')}
                >
                  <SearchIcon size={17} aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('header.menu')}
                  aria-haspopup="dialog"
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu"
                  onClick={toggleMenu}
                  className={cn(roundButton, 'text-foreground lg:hidden')}
                >
                  <MenuIcon size={19} aria-hidden="true" />
                </Button>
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
