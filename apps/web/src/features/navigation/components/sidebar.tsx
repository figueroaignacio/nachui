'use client';

import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useChatStore } from '@/features/chat/store/chat-store';
import { Link } from '@/i18n/navigation';
import { Button } from '@nachui/ui/components/button';
import { Tooltip } from '@nachui/ui/components/tooltip';
import { PanelLeftIcon } from '@nachui/ui/icons/panel-left';
import { SparklesIcon } from '@nachui/ui/icons/sparkles';
import { cn } from '@nachui/ui/lib/cn';
import { useIsClient } from '@nachui/ui/lib/overlay';
import { useTranslations } from 'next-intl';
import { useSidebarState } from '../hooks/use-sidebar-state';
import { REVEAL_ACTIVE_LINK_SCRIPT } from '../lib/reveal-active-link';
import { DocsNav, docsRow } from './docs-nav';

export function Sidebar() {
  const t = useTranslations('docs.sidebar');
  const tHeader = useTranslations('ui.header');
  const openChat = useChatStore((state) => state.openChat);
  const { collapsed, toggle } = useSidebarState();
  const mounted = useIsClient();
  const toggleLabel = collapsed ? t('show') : t('hide');

  return (
    <aside className="hidden lg:block">
      <div
        data-sidebar-rail
        className="sticky top-[calc(var(--site-header-height)+2.5rem)] grid h-[calc(100vh-var(--site-header-height)-4.5rem)] gap-3"
      >
        <div className="flex items-center gap-2">
          <Tooltip>
            <Tooltip.Trigger asChild>
              <Button
                variant="ghost"
                size="icon"
                data-sidebar-toggle
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                onClick={toggle}
                className="bg-island text-muted-foreground hover:text-foreground hover:bg-secondary shrink-0"
              >
                <PanelLeftIcon size={18} aria-hidden="true" />
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content side="right">{toggleLabel}</Tooltip.Content>
          </Tooltip>
          <Link
            data-sidebar-extra
            href="/"
            aria-label={tHeader('homeLink')}
            className="focus-visible:ring-ring flex h-9 items-center rounded-sm px-1 focus-visible:ring-2 focus-visible:outline-none"
          >
            <Logo withText size={20} />
          </Link>
        </div>

        <div data-sidebar-extra className="flex min-h-0 flex-col">
          <DocsNav className="flex-1" />
        </div>

        <div data-sidebar-extra className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            onClick={openChat}
            leftIcon={<SparklesIcon size={17} aria-hidden="true" />}
            className={cn(
              docsRow,
              'text-foreground hover:bg-secondary/60 h-9 min-w-0 flex-1 justify-start text-[15px] font-normal [&>span]:min-w-0 [&>span>span:last-child]:truncate',
            )}
          >
            {tHeader('ask')}
          </Button>
          <ThemeToggle className="size-9" />
          <LocaleSwitcher className="size-9" />
        </div>
      </div>
      {!mounted && <script dangerouslySetInnerHTML={{ __html: REVEAL_ACTIVE_LINK_SCRIPT }} />}
    </aside>
  );
}
