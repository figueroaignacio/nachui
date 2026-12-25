'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { ChevronDownIcon } from '../icons/chevron-down';
import { cn } from '../lib/cn';
import { Arrivals } from '../lib/arrival';
import { springs } from '../lib/motion';
import { useComposedRef } from '../lib/slot';
import { useIsomorphicLayoutEffect } from '../lib/use-isomorphic-layout-effect';

const SCROLL_BUTTON_VARIANTS = {
  hidden: { opacity: 0, y: 8, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springs.smooth,
  },
  exit: { opacity: 0, y: 6, scale: 0.94, transition: { duration: 0.12 } },
} as const;

const BOTTOM_THRESHOLD = 8;
const PROGRAMMATIC_SCROLL_TIMEOUT = 1000;

interface ConversationContextValue {
  stuck: boolean;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
  focusThread: () => void;
}

const ConversationContext = React.createContext<ConversationContextValue | null>(null);

const useConversationContext = (): ConversationContextValue => {
  const context = React.use(ConversationContext);
  if (!context) {
    throw new Error('Conversation parts must be used within Conversation');
  }
  return context;
};

const useConversation = (): ConversationContextValue => useConversationContext();

interface ConversationProps extends React.ComponentProps<'div'> {
  stickToBottom?: boolean;
  onStickChange?: (stuck: boolean) => void;
  label?: string;
  announcement?: string;
}

type ConversationContentProps = React.ComponentProps<'div'>;

interface ConversationScrollButtonProps extends React.ComponentProps<'button'> {
  label?: string;
}

type ConversationEmptyProps = React.ComponentProps<'div'>;

const isAtBottom = (element: HTMLElement) =>
  element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_THRESHOLD;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ConversationRoot = ({
  className,
  stickToBottom = true,
  onStickChange,
  label = 'Conversation',
  announcement = '',
  tabIndex,
  children,
  onScroll,
  ref,
  ...props
}: ConversationProps) => {
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const [stuck, setStuckState] = React.useState(true);
  const stuckRef = React.useRef(true);
  const onStickChangeRef = React.useRef(onStickChange);

  React.useLayoutEffect(() => {
    onStickChangeRef.current = onStickChange;
  });

  const setStuck = React.useCallback((next: boolean) => {
    if (stuckRef.current === next) return;
    stuckRef.current = next;
    setStuckState(next);
    onStickChangeRef.current?.(next);
  }, []);

  const pinnedTopRef = React.useRef<number | null>(null);
  const programmaticRef = React.useRef(false);
  const programmaticTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const endProgrammaticScroll = React.useCallback(() => {
    programmaticRef.current = false;
    if (programmaticTimer.current) {
      clearTimeout(programmaticTimer.current);
      programmaticTimer.current = null;
    }
  }, []);

  React.useEffect(() => endProgrammaticScroll, [endProgrammaticScroll]);

  const scrollToBottom = React.useCallback(
    (requested: ScrollBehavior = 'smooth') => {
      const element = scrollRef.current;
      if (!element) return;
      const behavior = requested === 'smooth' && prefersReducedMotion() ? 'auto' : requested;
      if (typeof element.scrollTo === 'function') {
        if (behavior === 'smooth') {
          endProgrammaticScroll();
          programmaticRef.current = true;
          programmaticTimer.current = setTimeout(
            endProgrammaticScroll,
            PROGRAMMATIC_SCROLL_TIMEOUT,
          );
        }
        element.scrollTo({ top: element.scrollHeight, behavior });
      } else {
        element.scrollTop = element.scrollHeight;
      }
      setStuck(true);
    },
    [endProgrammaticScroll, setStuck],
  );

  React.useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const events = ['scrollend', 'wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    for (const name of events) {
      element.addEventListener(name, endProgrammaticScroll, { passive: true });
    }
    return () => {
      for (const name of events) element.removeEventListener(name, endProgrammaticScroll);
    };
  }, [endProgrammaticScroll]);

  useIsomorphicLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || !stickToBottom) return;

    let frame: number | null = null;

    const pin = () => {
      if (!stuckRef.current) return;
      element.scrollTop = element.scrollHeight;
      pinnedTopRef.current = element.scrollTop;
    };

    const schedulePin = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        pin();
      });
    };

    pin();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(schedulePin);
    observer.observe(element);
    for (const child of Array.from(element.children)) {
      observer.observe(child);
    }

    const mutation =
      typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver((records) => {
            for (const record of records) {
              for (const node of Array.from(record.addedNodes)) {
                if (node instanceof Element) observer.observe(node);
              }
              for (const node of Array.from(record.removedNodes)) {
                if (node instanceof Element) observer.unobserve(node);
              }
            }
            schedulePin();
          });
    mutation?.observe(element, { childList: true });

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      mutation?.disconnect();
    };
  }, [stickToBottom]);

  const setRefs = useComposedRef<HTMLDivElement>(scrollRef, ref);

  const focusThread = React.useCallback(() => {
    scrollRef.current?.focus({ preventScroll: true });
  }, []);

  const value = React.useMemo<ConversationContextValue>(
    () => ({ stuck, scrollToBottom, focusThread }),
    [stuck, scrollToBottom, focusThread],
  );

  return (
    <ConversationContext value={value}>
      <div
        data-slot="conversation"
        ref={setRefs}
        role="log"
        aria-live="off"
        aria-label={label}
        tabIndex={tabIndex ?? 0}
        data-stuck={stuck ? 'true' : 'false'}
        onScroll={(event) => {
          const element = event.currentTarget;
          if (!programmaticRef.current) {
            if (isAtBottom(element)) setStuck(true);
            else if (element.scrollTop !== pinnedTopRef.current) setStuck(false);
          }
          onScroll?.(event);
        }}
        className={cn(
          'focus-visible:ring-ring relative min-h-0 w-full overflow-y-auto overscroll-contain scroll-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
          className,
        )}
        {...props}
      >
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
        {children}
      </div>
    </ConversationContext>
  );
};

ConversationRoot.displayName = 'Conversation';

const ConversationContent = ({ className, ref, ...props }: ConversationContentProps) => {
  return (
    <Arrivals>
      <div
        data-slot="conversation-content"
        ref={ref}
        className={cn('flex w-full flex-col gap-4 p-4', className)}
        {...props}
      />
    </Arrivals>
  );
};

const ConversationScrollButton = ({
  className,
  label = 'Scroll to bottom',
  onClick,
  children,
  ref,
  ...props
}: ConversationScrollButtonProps) => {
  const { stuck, scrollToBottom, focusThread } = useConversationContext();
  const shouldReduceMotion = useReducedMotion();
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);

  const setButtonRef = useComposedRef<HTMLButtonElement>(buttonRef, ref);

  React.useEffect(() => {
    const button = buttonRef.current;
    if (stuck && button && button === document.activeElement) focusThread();
  }, [stuck, focusThread]);

  return (
    <AnimatePresence>
      {!stuck && (
        <motion.div
          className="pointer-events-none sticky bottom-3 z-10 flex w-full justify-center"
          variants={shouldReduceMotion ? undefined : SCROLL_BUTTON_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <button
            data-slot="conversation-scroll-button"
            ref={setButtonRef}
            type="button"
            aria-label={label}
            onClick={(event) => {
              onClick?.(event);
              if (event.defaultPrevented) return;
              if (event.currentTarget === document.activeElement) focusThread();
              scrollToBottom();
            }}
            className={cn(
              'bg-card text-muted-foreground hover:text-foreground focus-visible:ring-ring pointer-events-auto flex size-8 items-center justify-center rounded-full shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none pointer-coarse:size-11',
              className,
            )}
            {...props}
          >
            {children ?? <ChevronDownIcon size={16} />}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const ConversationEmpty = ({ className, ref, ...props }: ConversationEmptyProps) => {
  return (
    <div
      data-slot="conversation-empty"
      ref={ref}
      className={cn(
        'text-muted-foreground flex h-full min-h-40 w-full flex-col items-center justify-center gap-1 p-6 text-center text-sm',
        className,
      )}
      {...props}
    />
  );
};

const Conversation = Object.assign(ConversationRoot, {
  Content: ConversationContent,
  ScrollButton: ConversationScrollButton,
  Empty: ConversationEmpty,
});

export { Conversation, useConversation };
export type {
  ConversationContentProps,
  ConversationEmptyProps,
  ConversationProps,
  ConversationScrollButtonProps,
};
