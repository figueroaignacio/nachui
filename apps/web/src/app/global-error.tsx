'use client';

import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/constants';
import en from '@/locales/en/pages.json';
import es from '@/locales/es/pages.json';
import { Button } from '@nachui/ui/components/button';
import { Typography } from '@nachui/ui/components/typography';
import { Flex } from '@nachui/ui/layout/flex';
import { usePathname } from 'next/navigation';

const COPY: Record<Locale, typeof en.globalError> = {
  en: en.globalError,
  es: es.globalError,
};

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const segment = usePathname()?.split('/')[1] ?? '';
  const locale = isLocale(segment) ? segment : DEFAULT_LOCALE;
  const copy = COPY[locale];

  return (
    <html lang={locale}>
      <body>
        <Flex
          direction="column"
          align="center"
          justify="center"
          className="min-h-screen p-4 text-center"
        >
          <Typography variant="h2" className="mb-2 text-3xl font-bold">
            {copy.title}
          </Typography>
          <Typography variant="p" className="text-muted-foreground mb-6">
            {copy.description}
          </Typography>
          <Button onClick={() => reset()}>{copy.retry}</Button>
        </Flex>
      </body>
    </html>
  );
}
