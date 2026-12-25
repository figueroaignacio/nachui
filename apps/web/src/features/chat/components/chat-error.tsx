import { Button } from '@nachui/ui/components/button';
import { Callout } from '@nachui/ui/components/callout';
import { RefreshIcon } from '@nachui/ui/icons/refresh';
import { useTranslations } from 'next-intl';
import type { ChatErrorCode } from '../lib/chat-error';

interface ChatErrorProps {
  code: ChatErrorCode | null;
  onRetry?: () => void;
}

type CodeWithCopy = Exclude<ChatErrorCode, 'aborted'>;

const WITH_COPY = new Set<ChatErrorCode>(['offline', 'rate_limit', 'auth', 'timeout', 'upstream']);

function hasCopy(code: ChatErrorCode | null): code is CodeWithCopy {
  return code !== null && WITH_COPY.has(code);
}

export function ChatError({ code, onRetry }: ChatErrorProps) {
  const t = useTranslations('components.chat.errors');

  const key: CodeWithCopy = hasCopy(code) ? code : 'unknown';

  const canRetry = onRetry !== undefined && key !== 'auth' && key !== 'rate_limit';

  return (
    <Callout variant="destructive">
      <Callout.Title>{t(`${key}.title`)}</Callout.Title>
      <Callout.Content>
        <p>{t(`${key}.body`)}</p>
        {canRetry && (
          <Button
            size="sm"
            onClick={onRetry}
            leftIcon={<RefreshIcon size={13} aria-hidden="true" />}
            className="mt-3"
          >
            {t('retry')}
          </Button>
        )}
      </Callout.Content>
    </Callout>
  );
}
