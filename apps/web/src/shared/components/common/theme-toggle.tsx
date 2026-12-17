'use client';

import { Button } from '@repo/ui/components/button';
import { MoonIcon } from '@repo/ui/icons/moon';
import { SunIcon } from '@repo/ui/icons/sun';
import { cn } from '@repo/ui/lib/cn';
import { useTranslations } from 'next-intl';
import { useTheme } from 'nach-themes';

export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations('ui.header');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={(e) => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark', e)}
      className={cn('text-muted-foreground hover:text-foreground size-8', className)}
    >
      {/* Both icons and both names render; the active theme decides which pair shows, so server and client markup match. */}
      <span className="dark:hidden">
        <SunIcon size={16} aria-hidden="true" />
        <span className="sr-only">{t('themeDark')}</span>
      </span>
      <span className="hidden dark:block">
        <MoonIcon size={16} aria-hidden="true" />
        <span className="sr-only">{t('themeLight')}</span>
      </span>
    </Button>
  );
}
