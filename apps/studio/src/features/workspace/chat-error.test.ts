import { describe, expect, it } from 'vitest';
import { COPY, resetTime } from '@/lib/copy';
import { readChatError } from './chat-error';

describe('readChatError', () => {
  it('reads the daily limit with the reset in local time', () => {
    const resetsAt = '2026-12-13T00:00:00.000Z';
    const error = new Error(
      JSON.stringify({
        statusCode: 429,
        error: 'limit',
        message: 'You used all 20 generations for today.',
        limit: 20,
        resetsAt,
      }),
    );
    expect(readChatError(error)).toEqual({
      kind: 'limit',
      title: "You've used all 20 generations for today",
      message: `More are available at ${resetTime(resetsAt)}. Your projects and versions are all here.`,
      retry: false,
    });
  });

  it('tells the throttle apart from the daily limit', () => {
    const failure = readChatError(
      new Error(JSON.stringify({ statusCode: 429, message: 'Too many requests.' })),
    );
    expect(failure).toMatchObject({ kind: 'busy', title: COPY.chat.busyTitle, retry: true });
  });

  it('shows the server text for a message it refused', () => {
    const failure = readChatError(
      new Error(JSON.stringify({ statusCode: 400, message: COPY.chat.tooLong })),
    );
    expect(failure).toMatchObject({ kind: 'invalid', message: COPY.chat.tooLong, retry: false });
  });

  it('reads expired sessions, stream errors and anything else', () => {
    expect(readChatError(new Error(JSON.stringify({ statusCode: 401, message: 'x' })))?.kind).toBe(
      'auth',
    );
    expect(readChatError(new Error('[nachui:timeout] The answer took too long.'))).toEqual({
      kind: 'stopped',
      title: COPY.chat.stoppedTitle,
      message: COPY.chat.stoppedBody,
      retry: true,
    });
    expect(readChatError(new Error(JSON.stringify({ statusCode: 500 })))?.kind).toBe('stopped');
    expect(readChatError(new Error('boom'))?.kind).toBe('stopped');
    expect(readChatError(undefined)).toBeNull();
  });
});
