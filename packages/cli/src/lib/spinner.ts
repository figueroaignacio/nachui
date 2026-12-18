import * as p from '@clack/prompts';

export interface SpinnerMessages<T> {
  start: string;
  success: (value: T) => string;
  failure: string;
}

export async function withSpinner<T>(
  messages: SpinnerMessages<T>,
  run: () => Promise<T>,
): Promise<T> {
  const s = p.spinner();
  s.start(messages.start.replace(/…$/, ''));

  try {
    const value = await run();
    s.stop(messages.success(value));
    return value;
  } catch (error) {
    s.error(messages.failure);
    throw error;
  }
}
