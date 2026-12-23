'use client';

import { Button } from '@nachui/ui/components/button';
import { MoonIcon } from '@nachui/ui/icons/moon';
import { SunIcon } from '@nachui/ui/icons/sun';
import { cn } from '@nachui/ui/lib/cn';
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
      <span className="in-[html.dark]:hidden">
        <SunIcon size={16} aria-hidden="true" />
        <span className="sr-only">{t('themeDark')}</span>
      </span>
      <span className="hidden in-[html.dark]:block">
        <MoonIcon size={16} aria-hidden="true" />
        <span className="sr-only">{t('themeLight')}</span>
      </span>
    </Button>
  );
}
