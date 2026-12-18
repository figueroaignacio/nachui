'use client';

import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { Badge } from '@nachui/ui/components/badge';
import { Button, buttonVariants } from '@nachui/ui/components/button';
import { Empty } from '@nachui/ui/components/empty';
import { Frame } from '@nachui/ui/components/frame';
import { ChevronLeftIcon } from '@nachui/ui/icons/chevron-left';
import { HomeIcon } from '@nachui/ui/icons/home';
import { Flex } from '@nachui/ui/layout/flex';
import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('pages.notFound');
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
                leftIcon={<ChevronLeftIcon className="size-4" />}
                onClick={() => router.back()}
              >
                {t('actionBack')}
              </Button>
              <Link href="/" className={buttonVariants({ size: 'sm' })}>
                <HomeIcon className="size-4" aria-hidden="true" />
                {t('actionHome')}
              </Link>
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
