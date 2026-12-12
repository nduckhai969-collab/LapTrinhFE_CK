import { useCallback, useEffect, useRef } from 'react';
import type { Conversation } from '../../types';
import { mapChatListToConversations } from '../../mappers/conversationMapper';
import { getUserList } from '../../services/authService';
import { roomService } from '../../services/roomService';

export interface UseRoomManagementOptions {
  onConversationsReplaced: (conversations: Conversation[]) => void;
  onConversationSelected: (id: string) => void;
  onConversationClosed: (conversationId: string) => void;
  onMessagesCleared: (conversationId: string) => void;
  onError: (message: string) => void;
  onDetailClosed: () => void;
}

export interface UseRoomManagementResult {
  createRoom: (roomName: string) => Promise<void>;
  joinRoom: (roomName: string) => Promise<void>;
  leaveRoom: (conversationId: string, roomName: string) => Promise<void>;
}

export function useRoomManagement(options: UseRoomManagementOptions): UseRoomManagementResult {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const refreshConversations = useCallback(async (): Promise<Conversation[]> => {
    const refreshedConversations = mapChatListToConversations(await getUserList());
    optionsRef.current.onConversationsReplaced(refreshedConversations);
    return refreshedConversations;
  }, []);

  const createRoom = useCallback(async (roomName: string) => {
    const { onConversationSelected, onError } = optionsRef.current;
    onError('');
    try {
      await roomService.createRoom(roomName);

      const refreshedConversations = await refreshConversations();
      const createdConversation = refreshedConversations.find(
        (conversation) => conversation.type === 'group' && conversation.name === roomName,
      );
      if (createdConversation !== undefined) {
        onConversationSelected(createdConversation.id);
      }
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : 'Không tạo được phòng.');
    }
  }, [refreshConversations]);

  const joinRoom = useCallback(async (roomName: string) => {
    const { onConversationSelected, onError } = optionsRef.current;
    onError('');
    try {
      await roomService.joinRoom(roomName);

      const refreshedConversations = await refreshConversations();
      const joinedConversation = refreshedConversations.find(
        (conversation) => conversation.type === 'group' && conversation.name === roomName,
      );
      if (joinedConversation !== undefined) {
        onConversationSelected(joinedConversation.id);
      }
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : 'Không tham gia được phòng.');
    }
  }, [refreshConversations]);

  const leaveRoom = useCallback(async (conversationId: string, roomName: string) => {
    const { onMessagesCleared, onConversationClosed, onError, onDetailClosed } = optionsRef.current;
    onError('');
    try {
      await roomService.leaveRoom(roomName);

      await refreshConversations();
      onMessagesCleared(conversationId);
      onConversationClosed(conversationId);
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : 'Không rời được phòng.');
    } finally {
      onDetailClosed();
    }
  }, [refreshConversations]);

  return { createRoom, joinRoom, leaveRoom };
}
