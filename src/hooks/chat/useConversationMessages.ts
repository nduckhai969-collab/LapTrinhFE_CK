import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Conversation, Message, User } from '../../types';
import { PAGINATION } from '../../constants/app.constants';
import { chatService } from '../../services/chatService';
import { getAuthSession } from '../../services/authService';
import { saveStartedConversation } from '../../services/conversationStorage';
import { DateTimeHelper } from '../../utils/datetime';

export interface UseConversationMessagesOptions {
  selectedConversationId: string | null;
  conversationsRef: RefObject<Conversation[]>;
  currentUserId: string;
  onMembersLoaded: (conversationId: string, members: User[]) => void;
}

export interface UseConversationMessagesResult {
  conversationMessages: Message[];
  messageError: string;
  setMessageError: (message: string) => void;
  isLoadingMessages: boolean;
  isLoadingOlderMessages: boolean;
  hasOlderMessages: boolean;
  sendMessage: (content: string) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  appendIncomingMessage: (message: Message) => void;
  clearMessagesForConversation: (conversationId: string) => void;
}

export function useConversationMessages(
  options: UseConversationMessagesOptions,
): UseConversationMessagesResult {
  const { selectedConversationId, conversationsRef, currentUserId, onMembersLoaded } = options;

  const [messages, setMessages] = useState<Message[]>([]);
  const [messageError, setMessageErrorState] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [messagePage, setMessagePage] = useState(1);

  const selectedConversationIdRef = useRef(selectedConversationId);
  useEffect(() => {
    selectedConversationIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  const onMembersLoadedRef = useRef(onMembersLoaded);
  useEffect(() => {
    onMembersLoadedRef.current = onMembersLoaded;
  }, [onMembersLoaded]);

  const findSelectedConversation = useCallback((): Conversation | null => (
    conversationsRef.current.find((item) => item.id === selectedConversationIdRef.current) ?? null
  ), [conversationsRef]);

  useEffect(() => {
    if (selectedConversationId === null) return;
    const conversation = conversationsRef.current.find((item) => item.id === selectedConversationId);
    if (conversation === undefined) return;

    let isCurrent = true;

    const loadInitialMessages = async () => {
      setIsLoadingMessages(true);
      setMessageErrorState('');
      setMessagePage(1);
      setHasOlderMessages(false);
      try {
        const { messages: loadedMessages, members } = await chatService.loadMessages(conversation, 1);
        if (!isCurrent) return;
        setMessages((current) => [
          ...current.filter((message) => message.conversationId !== conversation.id),
          ...loadedMessages,
        ]);
        if (members.length > 0) {
          onMembersLoadedRef.current(conversation.id, members);
        }
        setHasOlderMessages(loadedMessages.length >= PAGINATION.MESSAGES_PER_PAGE);
      } catch (error: unknown) {
        if (isCurrent) {
          setMessageErrorState(
            error instanceof Error ? error.message : 'Không tải được lịch sử tin nhắn.',
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadInitialMessages();
    return () => { isCurrent = false; };
  }, [selectedConversationId, conversationsRef]);

  const setMessageError = useCallback((message: string) => {
    setMessageErrorState(message);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const conversation = findSelectedConversation();
    if (conversation === null) {
      return;
    }
    setMessageErrorState('');
    try {
      const sentMessage = await chatService.sendMessage(conversation, content);
      const session = getAuthSession();
      if (session !== null) {
        saveStartedConversation(session.username, {
          ...conversation,
          lastMessage: sentMessage,
          updatedAt: sentMessage.createdAt,
        });
      }
      setMessages((current) => (current.some((message) => message.id === sentMessage.id)
        ? current
        : [...current, sentMessage]));
    } catch (error: unknown) {
      setMessageErrorState(error instanceof Error ? error.message : 'Không gửi được tin nhắn.');
    }
  }, [findSelectedConversation]);

  const loadOlderMessages = useCallback(async () => {
    const conversation = findSelectedConversation();
    if (conversation === null || isLoadingOlderMessages) {
      return;
    }
    const nextPage = messagePage + 1;
    setMessageErrorState('');
    setIsLoadingOlderMessages(true);
    try {
      const { messages: olderMessages } = await chatService.loadMessages(conversation, nextPage);
      setMessages((current) => {
        const existingIds = new Set(current.map((message) => message.id));
        const uniqueOlderMessages = olderMessages.filter((message) => !existingIds.has(message.id));
        return [...uniqueOlderMessages, ...current];
      });
      setMessagePage(nextPage);
      setHasOlderMessages(olderMessages.length >= PAGINATION.MESSAGES_PER_PAGE);
    } catch (error: unknown) {
      setMessageErrorState(
        error instanceof Error ? error.message : 'Không tải được tin nhắn cũ hơn.',
      );
    } finally {
      setIsLoadingOlderMessages(false);
    }
  }, [findSelectedConversation, isLoadingOlderMessages, messagePage]);

  const appendIncomingMessage = useCallback((incomingMessage: Message) => {
    setMessages((current) => {
      if (current.some((message) => message.id === incomingMessage.id)) {
        return current;
      }
      const isOwnEcho = incomingMessage.senderId === currentUserId
        && current.some((message) => message.id.startsWith('local-')
          && message.senderId === incomingMessage.senderId
          && message.conversationId === incomingMessage.conversationId
          && message.content === incomingMessage.content);
      return isOwnEcho ? current : [...current, incomingMessage];
    });
  }, [currentUserId]);

  const clearMessagesForConversation = useCallback((conversationId: string) => {
    setMessages((current) => current.filter((message) => message.conversationId !== conversationId));
  }, []);

  const conversationMessages = useMemo(() => (
    messages
      .filter((message) => message.conversationId === selectedConversationId)
      .sort((first, second) => DateTimeHelper.compareAscending(first.createdAt, second.createdAt))
  ), [messages, selectedConversationId]);

  return {
    conversationMessages,
    messageError,
    setMessageError,
    isLoadingMessages,
    isLoadingOlderMessages,
    hasOlderMessages,
    sendMessage,
    loadOlderMessages,
    appendIncomingMessage,
    clearMessagesForConversation,
  };
}
