import { useDocsNavigation } from '@/features/navigation/hooks/use-docs-navigation';
import { Link } from '@/i18n/navigation';
import { ChevronLeftIcon } from '@nachui/ui/icons/chevron-left';
import { ChevronRightIcon } from '@nachui/ui/icons/chevron-right';
import { Flex } from '@nachui/ui/layout/flex';
import { Stack } from '@nachui/ui/layout/stack';
import { useTranslations } from 'next-intl';

type DocsPaginationProps = {
  currentPath: string;
};

type NavItem = {
  title: string;
  href: string;
};

function PaginationLink({
  item,
  direction,
  label,
}: {
  item: NavItem | null;
  direction: 'prev' | 'next';
  label: string;
}) {
  const Icon = direction === 'prev' ? ChevronLeftIcon : ChevronRightIcon;
  const isNext = direction === 'next';

  if (!item) {
    return <div className="flex-1" />;
  }

  return (
    <Link
      href={item.href}
      className={`border-border hover:border-brand group flex-1 rounded-lg border px-5 py-4 transition-colors ${isNext ? 'text-right' : ''}`}
    >
      <Stack gap="2">
        <span
          className={`text-muted-foreground flex items-center gap-2 font-mono text-xs lowercase ${isNext ? 'justify-end' : ''}`}
        >
          {!isNext && <Icon className="h-4 w-4" />}
          {label}
          {isNext && <Icon className="h-4 w-4" />}
        </span>
        <span className="font-heading group-hover:text-brand-text text-base leading-none font-medium tracking-[-0.02em] transition-colors">
          {item.title}
        </span>
      </Stack>
    </Link>
  );
}

export function DocsPagination({ currentPath }: DocsPaginationProps) {
  const t = useTranslations('components.docsPagination');
  const { prev, next } = useDocsNavigation(currentPath);

  if (!prev && !next) {
    return null;
  }

  return (
    <Flex direction="column" justify="between" gap="4" className="mt-6 lg:flex-row">
      <PaginationLink item={prev} direction="prev" label={t('previous')} />
      <PaginationLink item={next} direction="next" label={t('next')} />
    </Flex>
  );
}
