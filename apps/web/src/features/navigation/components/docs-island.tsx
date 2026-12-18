'use client';

import { useChatStore } from '@/features/chat/store/chat-store';
import { useSearchStore } from '@/features/search/store/search-store';
import { useMenuStore } from '../store/menu-store';
import { usePathname } from '@/i18n/navigation';
import { Button } from '@nachui/ui/components/button';
import { Drawer } from '@nachui/ui/components/drawer';
import { ListIcon } from '@nachui/ui/icons/list';
import { MenuIcon } from '@nachui/ui/icons/menu';
import { SearchIcon } from '@nachui/ui/icons/search';
import { SparklesIcon } from '@nachui/ui/icons/sparkles';
import { cn } from '@nachui/ui/lib/cn';
import { useIsClient } from '@nachui/ui/lib/overlay';
import { useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDocsTree } from '../hooks/use-docs-tree';
import { findGroup } from '../lib/docs-tree';
import { focusRing } from '@/lib/styles';

type Heading = { id: string; text: string; level: number };

const HEADINGS_SELECTOR = '[data-doc-prose] :is(h2, h3)[id]';

const roundButton =
  'text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-11 items-center justify-center rounded-full transition-colors';

function readHeadings(): Heading[] {
  const seen = new Set<string>();
  const headings: Heading[] = [];
  document.querySelectorAll<HTMLElement>(HEADINGS_SELECTOR).forEach((heading) => {
    if (seen.has(heading.id)) return;
    seen.add(heading.id);
    headings.push({
      id: heading.id,
      text: heading.textContent?.trim() ?? '',
      level: heading.tagName === 'H3' ? 3 : 2,
    });
  });
  return headings;
}

export function DocsIsland() {
  const tHeader = useTranslations('ui.header');
  const pathname = usePathname();
  const mounted = useIsClient();
  const shouldReduceMotion = useReducedMotion();
  const openChat = useChatStore((state) => state.openChat);
  const menuOpen = useMenuStore((state) => state.isOpen);
  const toggleMenu = useMenuStore((state) => state.toggle);
  const openSearch = useSearchStore((state) => state.setIsOpen);
  const [tocOpen, setTocOpen] = useState(false);
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHeadings(readHeadings()));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const tree = useDocsTree();
  const group = findGroup(tree, pathname);
  const page = (group?.items ?? tree.links).find((item) => item.href === pathname);

  const goTo = (id: string) => {
    setTocOpen(false);
    requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: shouldReduceMotion ? 'instant' : 'smooth', block: 'start' });
      history.replaceState(null, '', `#${id}`);
    });
  };

  if (!mounted) return null;

  return createPortal(
    <>
      <div
        data-docs-island
        className="pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex gap-2 lg:hidden"
      >
        <button
          type="button"
          onClick={toggleMenu}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className={cn(
            'bg-inverse text-inverse-foreground pointer-events-auto flex h-13 min-w-0 flex-1 items-center gap-3 rounded-full ps-5 pe-4 text-start shadow-md transition-transform active:scale-[0.97] motion-reduce:transition-none',
            focusRing,
          )}
        >
          <MenuIcon size={18} aria-hidden="true" className="shrink-0" />
          <span className="flex min-w-0 flex-col leading-tight">
            {group && <span className="truncate text-xs opacity-75">{group.title}</span>}
            <span className="truncate text-[15px] font-medium">
              {page?.title ?? tHeader('menu')}
            </span>
          </span>
        </button>
        <div className="bg-popover text-popover-foreground pointer-events-auto flex h-13 items-center rounded-full px-1 shadow-md">
          {headings.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={tHeader('pageSections')}
              aria-haspopup="dialog"
              aria-expanded={tocOpen}
              aria-controls="docs-toc"
              onClick={() => setTocOpen(true)}
              className={roundButton}
            >
              <ListIcon size={18} aria-hidden="true" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={tHeader('search')}
            onClick={() => openSearch(true)}
            className={roundButton}
          >
            <SearchIcon size={18} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={tHeader('ask')}
            onClick={openChat}
            className={roundButton}
          >
            <SparklesIcon size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>
      <Drawer open={tocOpen} onOpenChange={setTocOpen}>
        <Drawer.Content
          id="docs-toc"
          closeLabel={tHeader('sheetClose')}
          handleLabel={tHeader('sheetResize')}
          className="sm:mx-auto sm:max-w-md"
        >
          <Drawer.Header className="mb-2">
            <Drawer.Title className="text-[15px]">{tHeader('pageSections')}</Drawer.Title>
          </Drawer.Header>
          <ul className="-mx-2">
            {headings.map((heading) => (
              <li key={heading.id}>
                <button
                  type="button"
                  onClick={() => goTo(heading.id)}
                  className={cn(
                    'hover:bg-muted focus-visible:ring-ring flex min-h-11 w-full items-center rounded-md px-2.5 text-start text-[15px] transition-colors focus-visible:ring-2 focus-visible:outline-none',
                    heading.level === 3 ? 'text-muted-foreground ps-6' : 'text-foreground',
                  )}
                >
                  {heading.text}
                </button>
              </li>
            ))}
          </ul>
        </Drawer.Content>
      </Drawer>
    </>,
    document.body,
  );
}
