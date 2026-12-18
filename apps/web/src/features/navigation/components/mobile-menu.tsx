'use client';

import { GitHubIcon } from '@/components/common/github-icon';
import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useChatStore } from '@/features/chat/store/chat-store';
import type { Navigation } from '@/lib/definitions';
import { GITHUB_REPO_URL } from '@/lib/domains';
import { isHiddenProductLink } from '@/lib/hidden-product-links';
import { Drawer } from '@nachui/ui/components/drawer';
import { SparklesIcon } from '@nachui/ui/icons/sparkles';
import { Button } from '@nachui/ui/components/button';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';
import { useDocsTree } from '../hooks/use-docs-tree';
import { DocsNav, docsRow } from './docs-nav';

type MobileMenuPanelProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileMenuPanel({ open, onClose }: MobileMenuPanelProps) {
  const t = useTranslations('ui');
  const openChat = useChatStore((state) => state.openChat);
  const { links, groups } = useDocsTree();

  const inMenu = new Set([...links, ...groups.flatMap((group) => group.items)].map((i) => i.href));
  const siteLinks = (t.raw('elementsMenu.items') as Navigation[])
    .filter((item) => !isHiddenProductLink(item.href) && !inMenu.has(item.href))
    .map(({ title, href }) => ({ title, href }));

  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Content
        id="mobile-menu"
        closeLabel={t('header.close')}
        handleLabel={t('header.sheetResize')}
        className="h-[85svh] sm:mx-auto sm:max-w-md"
      >
        <div className="absolute inset-0 flex flex-col gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Drawer.Header className="mb-0 flex h-6 shrink-0 items-center ps-3">
            <Drawer.Title className="text-base">{t('header.menu')}</Drawer.Title>
          </Drawer.Header>
          <DocsNav size="touch" extraLinks={siteLinks} onNavigate={onClose} className="flex-1" />
          <div className="flex shrink-0 items-center">
            <Button
              variant="ghost"
              onClick={() => {
                onClose();
                openChat();
              }}
              leftIcon={<SparklesIcon size={18} aria-hidden="true" />}
              className={cn(
                docsRow,
                'text-foreground h-11 min-w-0 flex-1 justify-start text-base font-normal [&>span]:min-w-0 [&>span>span:last-child]:truncate',
              )}
            >
              {t('header.ask')}
            </Button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label={t('header.github')}
              className="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring inline-flex size-11 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <GitHubIcon size={16} />
            </a>
            <ThemeToggle className="size-11" />
            <LocaleSwitcher className="size-11" />
          </div>
        </div>
      </Drawer.Content>
    </Drawer>
  );
}
