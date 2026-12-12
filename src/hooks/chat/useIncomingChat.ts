import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Conversation, Message } from '../../types';
import { SOCKET_EVENTS } from '../../constants/socket.constants';
import { chatService } from '../../services/chatService';
import { onSocketMessage } from '../../services/websocketService';

export interface UseIncomingChatOptions {
  conversationsRef: RefObject<Conversation[]>;
  onConversationDiscovered: (conversation: Conversation) => void;
  onMessageReceived: (message: Message) => void;
  onMessageError: (message: string) => void;
}

export function useIncomingChat(options: UseIncomingChatOptions): void {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => onSocketMessage((response) => {
    const currentOptions = optionsRef.current;

    if (response.event === SOCKET_EVENTS.SEND_CHAT && response.status === 'error') {
      currentOptions.onMessageError(response.mes ?? 'Máy chủ từ chối gửi tin nhắn.');
      return;
    }

    const incoming = chatService.resolveIncomingChat(response, currentOptions.conversationsRef.current);
    if (incoming === null) {
      return;
    }

    if (!incoming.isKnownConversation) {
      currentOptions.onConversationDiscovered(incoming.conversation);
    }
    currentOptions.onMessageReceived(incoming.message);
  }), []);
}
