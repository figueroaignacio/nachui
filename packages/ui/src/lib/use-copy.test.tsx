import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCopy } from './use-copy';

const writeText = vi.fn<(text: string) => Promise<void>>();
const execCommand = vi.fn<() => boolean>();

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue();
  execCommand.mockReset().mockReturnValue(true);
  Object.assign(navigator, { clipboard: { writeText } });
  Object.assign(document, { execCommand });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useCopy', () => {
  it('copies, tells you and resets', async () => {
    const onCopied = vi.fn();
    const { result } = renderHook(() => useCopy({ onCopied, resetAfter: 500 }));
    await act(() => result.current.copy('hello'));
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(onCopied).toHaveBeenCalledWith('hello');
    expect(result.current.state).toBe('copied');
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.state).toBe('idle');
  });

  it('falls back to a selection when the clipboard is blocked', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    const { result } = renderHook(() => useCopy());
    await act(() => result.current.copy('hello'));
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(result.current.state).toBe('copied');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('reports the failure when both ways are blocked', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    execCommand.mockReturnValue(false);
    const onCopied = vi.fn();
    const { result } = renderHook(() => useCopy({ onCopied }));
    await act(() => result.current.copy('hello'));
    expect(result.current.state).toBe('failed');
    expect(onCopied).not.toHaveBeenCalled();
  });
});
