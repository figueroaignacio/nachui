'use client';

import { useMounted } from '@/hooks/use-mounted';
import { useChatStore } from '@/features/chat/store/chat-store';
import { OPEN_SEARCH_EVENT } from '@/features/shell/components/site-header';
import { useMenuStore } from '@/features/shell/store/menu-store';
import { usePathname } from '@/i18n/navigation';
import { getDocsSections } from '@/lib/docs-navigation';
import { Drawer } from '@repo/ui/components/drawer';
import { MenuIcon } from '@repo/ui/icons/menu';
import { SearchIcon } from '@repo/ui/icons/search';
import { SparklesIcon } from '@repo/ui/icons/sparkles';
import { cn } from '@repo/ui/lib/cn';
import { useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type Heading = { id: string; text: string; level: number };

const HEADINGS_SELECTOR = '[data-doc-prose] :is(h2, h3)[id]';

const focusRing =
  'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none';

const roundButton = cn(
  'text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-11 items-center justify-center rounded-full transition-colors',
  focusRing,
);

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

/**
 * The docs' way around on a phone, at the bottom where the thumb is: the
 * current page opens the menu, then the page's sections, search and the
 * assistant. It replaces the sidebar drawer below desktop.
 */
export function DocsIsland() {
  const t = useTranslations('docs');
  const tHeader = useTranslations('ui.header');
  const pathname = usePathname();
  const mounted = useMounted();
  const shouldReduceMotion = useReducedMotion();
  const openChat = useChatStore((state) => state.openChat);
  const menuOpen = useMenuStore((state) => state.isOpen);
  const toggleMenu = useMenuStore((state) => state.toggle);
  const [tocOpen, setTocOpen] = useState(false);
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHeadings(readHeadings()));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const sections = getDocsSections(t);
  const section = sections.find((entry) => entry.items.some((item) => item.href === pathname));
  const page = section?.items.find((item) => item.href === pathname);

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
            {section && <span className="truncate text-xs opacity-75">{section.title}</span>}
            <span className="truncate text-[15px] font-medium">
              {page?.title ?? tHeader('menu')}
            </span>
          </span>
        </button>
        <div className="bg-popover text-popover-foreground pointer-events-auto flex h-13 items-center rounded-full px-1 shadow-md">
          {headings.length > 0 && (
            <button
              type="button"
              aria-label={tHeader('pageSections')}
              aria-haspopup="dialog"
              aria-expanded={tocOpen}
              aria-controls="docs-toc"
              onClick={() => setTocOpen(true)}
              className={roundButton}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
              </svg>
            </button>
          )}
          <button
            type="button"
            aria-label={tHeader('search')}
            onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
            className={roundButton}
          >
            <SearchIcon size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={tHeader('ask')}
            onClick={openChat}
            className={roundButton}
          >
            <SparklesIcon size={18} aria-hidden="true" />
          </button>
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
