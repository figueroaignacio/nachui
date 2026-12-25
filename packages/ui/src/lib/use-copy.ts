'use client';

import * as React from 'react';

export type CopyState = 'idle' | 'copied' | 'failed';

interface CopyOptions {
  onCopied?: (text: string) => void;
  resetAfter?: number;
}

function copyWithSelection(text: string) {
  const active = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  (active?.closest('[role="dialog"], [role="alertdialog"]') ?? document.body).append(textarea);
  textarea.focus();
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (active instanceof HTMLElement) active.focus();
  }
}

async function writeText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text);
  }
}

export function useCopy({ onCopied, resetAfter = 1500 }: CopyOptions = {}) {
  const [state, setState] = React.useState<CopyState>('idle');
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = React.useRef(false);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const copy = async (text: string) => {
    const copied = await writeText(text);
    if (copied) onCopied?.(text);
    if (!mounted.current) return;
    setState(copied ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), resetAfter);
  };

  return { state, copy };
}
