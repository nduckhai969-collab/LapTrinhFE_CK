import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Conversation, User } from '../../types';
import { mapChatListToConversations } from '../../mappers/conversationMapper';
import { getAuthSession, getUserList } from '../../services/authService';
import { loadStartedConversations } from '../../services/conversationStorage';

export interface UseConversationsResult {
  conversations: Conversation[];
  conversationsRef: RefObject<Conversation[]>;
  selectedConversationId: string | null;
  selectedConversation: Conversation | null;
  setSelectedConversationId: (id: string | null) => void;
  filteredConversations: Conversation[];
  searchValue: string;
  setSearchValue: (value: string) => void;
  isLoadingConversations: boolean;
  conversationError: string;
  setConversationError: (message: string) => void;
  selectConversation: (id: string) => void;
  replaceConversations: (conversations: Conversation[]) => void;
  removeConversation: (id: string) => void;
  appendConversationIfMissing: (conversation: Conversation) => void;
  updateConversationParticipants: (id: string, members: User[]) => void;
}

export function useConversations(): UseConversationsResult {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationIdState] = useState<string | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [conversationError, setConversationErrorState] = useState('');
  const [searchValue, setSearchValue] = useState('');

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    let isCurrent = true;

    getUserList()
      .then((entries) => {
        if (isCurrent) {
          const serverConversations = mapChatListToConversations(entries);
          const username = getAuthSession()?.username;
          const savedConversations = username === undefined
            ? []
            : loadStartedConversations(username);
          const serverDirectNames = new Set(
            serverConversations
              .filter((conversation) => conversation.type === 'direct')
              .map((conversation) => conversation.name?.toLowerCase()),
          );
          setConversations([
            ...serverConversations,
            ...savedConversations.filter((conversation) =>
              !serverDirectNames.has(conversation.name?.toLowerCase()),
            ),
          ]);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setConversationErrorState(
            error instanceof Error ? error.message : 'Không tải được danh sách hội thoại.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingConversations(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const selectConversation = useCallback((id: string) => {
    setSelectedConversationIdState(id);
    setConversations((current) => {
      const hasUnread = current.some(
        (conversation) => conversation.id === id && conversation.unreadCount > 0,
      );
      if (!hasUnread) {
        return current;
      }
      return current.map((conversation) => (
        conversation.id === id ? { ...conversation, unreadCount: 0 } : conversation
      ));
    });
  }, []);

  const setSelectedConversationId = useCallback((id: string | null) => {
    setSelectedConversationIdState(id);
  }, []);

  const setConversationError = useCallback((message: string) => {
    setConversationErrorState(message);
  }, []);

  const replaceConversations = useCallback((next: Conversation[]) => {
    setConversations(next);
  }, []);

  const removeConversation = useCallback((id: string) => {
    setConversations((current) => current.filter((conversation) => conversation.id !== id));
    setSelectedConversationIdState((current) => (current === id ? null : current));
  }, []);

  const appendConversationIfMissing = useCallback((conversation: Conversation) => {
    setConversations((current) => (current.some((item) => item.id === conversation.id)
      ? current
      : [conversation, ...current]));
  }, []);

  const updateConversationParticipants = useCallback((id: string, members: User[]) => {
    setConversations((current) => current.map((conversation) => (
      conversation.id === id ? { ...conversation, participants: members } : conversation
    )));
  }, []);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  ) ?? null;

  const filteredConversations = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (keyword === '') {
      return conversations;
    }
    return conversations.filter(
      (conversation) => (conversation.name ?? '').toLowerCase().includes(keyword),
    );
  }, [conversations, searchValue]);

  return {
    conversations,
    conversationsRef,
    selectedConversationId,
    selectedConversation,
    setSelectedConversationId,
    filteredConversations,
    searchValue,
    setSearchValue,
    isLoadingConversations,
    conversationError,
    setConversationError,
    selectConversation,
    replaceConversations,
    removeConversation,
    appendConversationIfMissing,
    updateConversationParticipants,
  };
}
