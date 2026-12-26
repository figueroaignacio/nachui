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
  label?: string;
  className?: string;
}

export function CopyButton({ value, label: text, className }: CopyButtonProps) {
  const { isCopied, copyToClipboard } = useCopyToClipboard(2000);
  const t = useTranslations('components.codeblockWrapper');
  const label = isCopied ? t('copied') : t('copy');
  const icon = isCopied ? (
    <CheckIcon size={14} aria-hidden="true" />
  ) : (
    <CopyIcon size={14} aria-hidden="true" />
  );

  if (text) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => copyToClipboard(value)}
        aria-label={label}
        leftIcon={icon}
        className={cn(
          'text-muted-foreground hover:text-foreground h-7 shrink-0 rounded-sm px-2 text-xs pointer-coarse:h-11',
          isCopied && 'text-success-text hover:text-success-text',
          className,
        )}
      >
        {isCopied ? t('copied') : text}
      </Button>
    );
  }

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
          {icon}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip>
  );
}
