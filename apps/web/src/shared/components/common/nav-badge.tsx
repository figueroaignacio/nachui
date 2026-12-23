import type { DocBadge } from '@/lib/definitions';
import { Badge } from '@nachui/ui/components/badge';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

const variantByBadge = {
  new: 'secondary',
  updated: 'outline',
} as const;

export function NavBadge({ badge, className }: { badge?: DocBadge; className?: string }) {
  const t = useTranslations('docs.badges');

  if (!badge || !(badge in variantByBadge)) return null;

  return (
    <Badge variant={variantByBadge[badge]} className={cn('px-1.5 py-px text-xs', className)}>
      {t(badge)}
    </Badge>
  );
}
