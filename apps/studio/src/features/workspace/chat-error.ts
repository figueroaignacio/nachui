import { COPY, limitBody, limitTitle } from '@/lib/copy';

export type ChatFailure = {
  kind: 'limit' | 'auth' | 'busy' | 'invalid' | 'stopped';
  title: string;
  message: string;
  retry: boolean;
};

type ErrorBody = {
  statusCode?: number;
  error?: string;
  message?: unknown;
  limit?: unknown;
  resetsAt?: unknown;
};

function stopped(): ChatFailure {
  return {
    kind: 'stopped',
    title: COPY.chat.stoppedTitle,
    message: COPY.chat.stoppedBody,
    retry: true,
  };
}

/** The transport puts the response body in the error message; read it back. */
export function readChatError(error: Error | undefined): ChatFailure | null {
  if (!error) return null;
  let data: ErrorBody;
  try {
    data = JSON.parse(error.message) as ErrorBody;
  } catch {
    return stopped();
  }
  if (typeof data !== 'object' || data === null) return stopped();

  if (data.statusCode === 429 && data.error === 'limit') {
    return {
      kind: 'limit',
      title: limitTitle(typeof data.limit === 'number' ? data.limit : undefined),
      message: limitBody(typeof data.resetsAt === 'string' ? data.resetsAt : undefined),
      retry: false,
    };
  }
  if (data.statusCode === 429) {
    return { kind: 'busy', title: COPY.chat.busyTitle, message: COPY.chat.busyBody, retry: true };
  }
  if (data.statusCode === 401) {
    return { kind: 'auth', title: '', message: '', retry: false };
  }
  if (data.statusCode === 400 && typeof data.message === 'string') {
    return { kind: 'invalid', title: COPY.chat.notSentTitle, message: data.message, retry: false };
  }
  return stopped();
}
