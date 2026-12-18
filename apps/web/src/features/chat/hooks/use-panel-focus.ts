'use client';

import { useEffect, type RefObject } from 'react';
import { focusFirst, trapFocus, useLayer } from '@nachui/ui/lib/overlay';

interface PanelFocusOptions {
  open: boolean;
  onClose: () => void;
  ref: RefObject<HTMLElement | null>;
  modal: boolean;
}

export function usePanelFocus({ open, onClose, ref, modal }: PanelFocusOptions) {
  const layer = useLayer(open, modal, ref);

  useEffect(() => {
    if (!open) return;

    const panel = ref.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => {
      if (ref.current) focusFirst(ref.current);
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!layer.isTopmost()) return;
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (modal && ref.current) trapFocus(event, ref.current);
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      if (panel?.contains(document.activeElement)) previouslyFocused?.focus();
    };
  }, [open, onClose, ref, modal, layer]);
}
