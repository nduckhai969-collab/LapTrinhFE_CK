import type { ChatListEntryRaw } from '../../types/conversation.types';
import {
  RESET_CONVERSATION,
  SET_ACTIVE_CONVERSATION,
  SET_CONVERSATION_ERROR,
  SET_CONVERSATION_KEYWORD,
  SET_CONVERSATION_LOADING,
  SET_CONVERSATIONS,
} from './conversationActionTypes';
import type { ConversationAction } from './conversationActions';

export interface ConversationState {
  conversations: ChatListEntryRaw[];
  activeConversationName: string | null;
  keyword: string;
  isLoading: boolean;
  error: string | null;
}

export const initialConversationState: ConversationState = {
  conversations: [],
  activeConversationName: null,
  keyword: '',
  isLoading: false,
  error: null,
};

export function conversationReducer(
  state: ConversationState = initialConversationState,
  action: ConversationAction,
): ConversationState {
  switch (action.type) {
    case SET_CONVERSATIONS:
      return {
        ...state,
        conversations: action.payload,
      };

    case SET_ACTIVE_CONVERSATION:
      return {
        ...state,
        activeConversationName: action.payload,
      };

    case SET_CONVERSATION_KEYWORD:
      return {
        ...state,
        keyword: action.payload,
      };

    case SET_CONVERSATION_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case SET_CONVERSATION_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case RESET_CONVERSATION:
      return initialConversationState;

    default:
      return state;
  }
}
