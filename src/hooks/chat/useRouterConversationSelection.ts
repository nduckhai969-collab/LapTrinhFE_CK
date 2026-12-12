import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Conversation } from '../../types';
import { ROUTE_PATHS } from '../../routes/routePaths';

export interface UseRouterConversationSelectionOptions {
  conversations: Conversation[];
  onConversationSelected: (id: string) => void;
}

interface RouterConversationState {
  notificationConversationId?: unknown;
  openContact?: unknown;
}

export function useRouterConversationSelection(
  options: UseRouterConversationSelectionOptions,
): void {
  const { conversations, onConversationSelected } = options;
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const routerState = location.state as RouterConversationState | null;
    if (routerState === null) {
      return;
    }

    const notificationId = routerState.notificationConversationId;
    const contactName = routerState.openContact;
    if (typeof notificationId !== 'string' && typeof contactName !== 'string') {
      return;
    }
    if (conversations.length === 0) {
      return;
    }

    if (typeof notificationId === 'string') {
      const matchingConversation = conversations.find(
        (conversation) => conversation.id === notificationId,
      );
      if (matchingConversation !== undefined) {
        onConversationSelected(matchingConversation.id);
      }
    } else if (typeof contactName === 'string') {
      const existingConversation = conversations.find(
        (conversation) => conversation.type === 'direct' && conversation.name === contactName,
      );
      if (existingConversation !== undefined) {
        onConversationSelected(existingConversation.id);
      }
    }

    navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
  }, [conversations, location.state, navigate, onConversationSelected]);
}
