import type { ChatMessage } from '../../types/message.types';
import {
  APPEND_MESSAGE,
  RESET_MESSAGE,
  SET_MESSAGE_ERROR,
  SET_MESSAGE_LOADING,
  SET_MESSAGE_PAGE,
  SET_MESSAGES,
} from './messageActionTypes';
import type { MessageAction } from './messageActions';

export interface MessageState {
  messagesByConversation: Record<string, ChatMessage[]>;
  pageByConversation: Record<string, number>;
  isLoading: boolean;
  error: string | null;
}

export const initialMessageState: MessageState = {
  messagesByConversation: {},
  pageByConversation: {},
  isLoading: false,
  error: null,
};

export function messageReducer(
  state: MessageState = initialMessageState,
  action: MessageAction,
): MessageState {
  switch (action.type) {
    case SET_MESSAGES:
      return {
        ...state,
        messagesByConversation: {
          ...state.messagesByConversation,
          [action.payload.conversationName]: action.payload.messages,
        },
      };

    case APPEND_MESSAGE: {
      const current = state.messagesByConversation[action.payload.conversationName] ?? [];
      return {
        ...state,
        messagesByConversation: {
          ...state.messagesByConversation,
          [action.payload.conversationName]: [...current, action.payload.message],
        },
      };
    }

    case SET_MESSAGE_PAGE:
      return {
        ...state,
        pageByConversation: {
          ...state.pageByConversation,
          [action.payload.conversationName]: action.payload.page,
        },
      };

    case SET_MESSAGE_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case SET_MESSAGE_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case RESET_MESSAGE:
      return initialMessageState;

    default:
      return state;
  }
}
