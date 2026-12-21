'use client';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { Button } from '@nachui/ui/components/button';
import { Tooltip } from '@nachui/ui/components/tooltip';
import { CheckIcon } from '@nachui/ui/icons/check';
import { CopyIcon } from '@nachui/ui/icons/copy';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

interface CopyButtonProps {
  value: string;
  className?: string;
}

export function CopyButton({ value, className }: CopyButtonProps) {
  const { isCopied, copyToClipboard } = useCopyToClipboard(2000);
  const t = useTranslations('components.codeblockWrapper');
  const label = isCopied ? t('copied') : t('copy');

  return (
    <Tooltip>
      <Tooltip.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => copyToClipboard(value)}
          aria-label={label}
          className={cn('text-muted-foreground hover:text-foreground size-8', className)}
        >
          {isCopied ? (
            <CheckIcon size={16} aria-hidden="true" />
          ) : (
            <CopyIcon size={16} aria-hidden="true" />
          )}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip>
  );
}
