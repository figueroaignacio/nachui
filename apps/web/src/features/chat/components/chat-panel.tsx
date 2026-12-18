'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useMediaQuery } from '@/hooks/use-media-query';
import { lockPageScroll } from '@nachui/ui/lib/overlay';

import { useChatStore } from '../store/chat-store';
import { ChatWindow } from './chat-window';

export function ChatPanel() {
  const {
    isOpen,
    setIsOpen,
    messages,
    isLoading,
    isStreaming,
    wasStopped,
    errorCode,
    sendMessage,
    handleSuggestionClick,
    retry,
    resetChat,
    stop,
    attachment,
    setAttachment,
  } = useChatStore(
    useShallow((s) => ({
      isOpen: s.isOpen,
      setIsOpen: s.setIsOpen,
      messages: s.messages,
      isLoading: s.isLoading,
      isStreaming: s.isStreaming,
      wasStopped: s.wasStopped,
      errorCode: s.errorCode,
      sendMessage: s.sendMessage,
      handleSuggestionClick: s.handleSuggestionClick,
      retry: s.retry,
      resetChat: s.resetChat,
      stop: s.stop,
      attachment: s.attachment,
      setAttachment: s.setAttachment,
    })),
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const submit = useCallback(
    (text: string) => {
      const quote = attachment ?? undefined;
      setAttachment(null);
      if (!isOpen) setIsOpen(true);
      void sendMessage(text, quote);
    },
    [attachment, setAttachment, isOpen, setIsOpen, sendMessage],
  );

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  const isMobile = useMediaQuery('(max-width: 47.99rem)');
  useLayoutEffect(() => (isOpen && isMobile ? lockPageScroll() : undefined), [isOpen, isMobile]);

  return (
    <ChatWindow
      isOpen={isOpen}
      messages={messages}
      isLoading={isLoading}
      isStreaming={isStreaming}
      wasStopped={wasStopped}
      errorCode={errorCode}
      messagesEndRef={messagesEndRef}
      onSubmit={submit}
      onStop={stop}
      onClose={handleClose}
      onReset={resetChat}
      attachment={attachment}
      onRemoveAttachment={() => setAttachment(null)}
      onSuggestionClick={handleSuggestionClick}
      onRetry={retry}
      isModal={isMobile}
    />
  );
}
