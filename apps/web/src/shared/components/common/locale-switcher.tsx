'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { LOCALES } from '@/lib/constants';
import { Button } from '@nachui/ui/components/button';
import { DropdownMenu } from '@nachui/ui/components/dropdown-menu';
import { CheckIcon } from '@nachui/ui/icons/check';
import { LanguagesIcon } from '@nachui/ui/icons/languages';
import { cn } from '@nachui/ui/lib/cn';
import type { Locale } from 'next-intl';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';

const LOCALE_NAMES: Record<string, string> = {
  en: 'English',
  es: 'Español',
};

export function LocaleSwitcher({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('components.localeSwitcher');
  const [isPending, startTransition] = useTransition();

  function handleLocaleChange(newLocale: Locale) {
    startTransition(() => {
      router.replace({ pathname }, { locale: newLocale });
    });
  }

  const localeName = (code: string) => LOCALE_NAMES[code] ?? code.toUpperCase();

  return (
    <DropdownMenu variant="plain">
      <DropdownMenu.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title={t('label')}
          aria-label={`${t('label')}: ${localeName(locale)}`}
          className={cn('text-muted-foreground hover:text-foreground size-8', className)}
        >
          <LanguagesIcon size={16} aria-hidden="true" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" className="min-w-44">
        <DropdownMenu.Label className="tracking-normal normal-case">
          {t('heading')}
        </DropdownMenu.Label>
        {LOCALES.map((localeOption) => {
          const isCurrent = locale === localeOption;

          return (
            <DropdownMenu.Item
              key={localeOption}
              onClick={() => handleLocaleChange(localeOption as Locale)}
              disabled={isPending}
              className="justify-between gap-6"
            >
              <span className={isCurrent ? 'text-foreground font-medium' : ''}>
                {localeName(localeOption)}
              </span>
              {isCurrent && <CheckIcon size={15} aria-hidden="true" />}
            </DropdownMenu.Item>
          );
        })}
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
