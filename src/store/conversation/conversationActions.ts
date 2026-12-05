import type { ConversationItem } from '../../types/conversation.types';
import {
  RESET_CONVERSATION,
  SET_ACTIVE_CONVERSATION,
  SET_CONVERSATION_ERROR,
  SET_CONVERSATION_KEYWORD,
  SET_CONVERSATION_LOADING,
  SET_CONVERSATIONS,
} from './conversationActionTypes';

export interface SetConversationsAction {
  type: typeof SET_CONVERSATIONS;
  payload: ConversationItem[];
}

export interface SetActiveConversationAction {
  type: typeof SET_ACTIVE_CONVERSATION;
  payload: string | null;
}

export interface SetConversationKeywordAction {
  type: typeof SET_CONVERSATION_KEYWORD;
  payload: string;
}

export interface SetConversationLoadingAction {
  type: typeof SET_CONVERSATION_LOADING;
  payload: boolean;
}

export interface SetConversationErrorAction {
  type: typeof SET_CONVERSATION_ERROR;
  payload: string | null;
}

export interface ResetConversationAction {
  type: typeof RESET_CONVERSATION;
}

export type ConversationAction =
  | SetConversationsAction
  | SetActiveConversationAction
  | SetConversationKeywordAction
  | SetConversationLoadingAction
  | SetConversationErrorAction
  | ResetConversationAction;

export function setConversations(
  conversations: ConversationItem[],
): SetConversationsAction {
  return {
    type: SET_CONVERSATIONS,
    payload: conversations,
  };
}

export function setActiveConversation(
  name: string | null,
): SetActiveConversationAction {
  return {
    type: SET_ACTIVE_CONVERSATION,
    payload: name,
  };
}

export function setConversationKeyword(keyword: string): SetConversationKeywordAction {
  return {
    type: SET_CONVERSATION_KEYWORD,
    payload: keyword,
  };
}

export function setConversationLoading(
  isLoading: boolean,
): SetConversationLoadingAction {
  return {
    type: SET_CONVERSATION_LOADING,
    payload: isLoading,
  };
}

export function setConversationError(
  error: string | null,
): SetConversationErrorAction {
  return {
    type: SET_CONVERSATION_ERROR,
    payload: error,
  };
}

export function resetConversation(): ResetConversationAction {
  return {
    type: RESET_CONVERSATION,
  };
}
