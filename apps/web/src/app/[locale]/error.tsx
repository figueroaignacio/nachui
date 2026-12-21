'use client';

import { GITHUB_ISSUES_URL } from '@/lib/domains';
import { Button, buttonVariants } from '@nachui/ui/components/button';
import { Typography } from '@nachui/ui/components/typography';
import { Flex } from '@nachui/ui/layout/flex';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('pages.error');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Flex direction="column" align="center" justify="center" className="min-h-[50vh] space-y-4">
      <Typography variant="h2" className="text-2xl font-bold tracking-tight">
        {t('title')}
      </Typography>
      <Typography variant="p" className="text-muted-foreground max-w-md text-center">
        {t('description')}
      </Typography>
      <Flex gap="2" wrap="wrap" justify="center">
        <Button onClick={() => reset()}>{t('retry')}</Button>
        <a
          href={GITHUB_ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: 'outline' })}
        >
          {t('report')}
        </a>
      </Flex>
    </Flex>
  );
}
