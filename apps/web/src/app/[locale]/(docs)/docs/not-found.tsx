'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { Badge } from '@nachui/ui/components/badge';
import { Button } from '@nachui/ui/components/button';
import { Empty } from '@nachui/ui/components/empty';
import { Frame } from '@nachui/ui/components/frame';
import { BookIcon } from '@nachui/ui/icons/book';
import { HomeIcon } from '@nachui/ui/icons/home';
import { Flex } from '@nachui/ui/layout/flex';
import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('docs.notFound');
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Flex align="center" justify="center" className="min-h-[75vh] px-4 py-16">
      <Frame className="w-full max-w-md">
        <Frame.Panel>
          <Empty className="px-4 py-8">
            <Empty.Header>
              <Empty.Media>
                <Badge
                  variant="outline"
                  className="text-muted-foreground px-2.5 py-1 font-mono text-sm tracking-widest"
                >
                  404
                </Badge>
              </Empty.Media>
              <Empty.Title as="h2" className="text-xl">
                {t('title')}
              </Empty.Title>
              <Empty.Description>{t('description')}</Empty.Description>
            </Empty.Header>
            <Empty.Content>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<HomeIcon className="size-4" />}
                onClick={() => router.push('/')}
              >
                {t('goHome')}
              </Button>
              <Button
                size="sm"
                leftIcon={<BookIcon className="size-4" />}
                onClick={() => router.push('/docs')}
              >
                {t('goDocs')}
              </Button>
            </Empty.Content>
          </Empty>
        </Frame.Panel>
        <Frame.Footer className="justify-center">
          <code className="text-muted-foreground max-w-full truncate font-mono text-xs">
            {pathname}
          </code>
        </Frame.Footer>
      </Frame>
    </Flex>
  );
}
