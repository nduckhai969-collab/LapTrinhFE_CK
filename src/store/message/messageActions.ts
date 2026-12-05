import type { ChatMessage } from '../../types/message.types';
import {
  APPEND_MESSAGE,
  RESET_MESSAGE,
  SET_MESSAGE_ERROR,
  SET_MESSAGE_LOADING,
  SET_MESSAGE_PAGE,
  SET_MESSAGES,
} from './messageActionTypes';

export interface SetMessagesAction {
  type: typeof SET_MESSAGES;
  payload: {
    conversationName: string;
    messages: ChatMessage[];
  };
}

export interface AppendMessageAction {
  type: typeof APPEND_MESSAGE;
  payload: {
    conversationName: string;
    message: ChatMessage;
  };
}

export interface SetMessagePageAction {
  type: typeof SET_MESSAGE_PAGE;
  payload: {
    conversationName: string;
    page: number;
  };
}

export interface SetMessageLoadingAction {
  type: typeof SET_MESSAGE_LOADING;
  payload: boolean;
}

export interface SetMessageErrorAction {
  type: typeof SET_MESSAGE_ERROR;
  payload: string | null;
}

export interface ResetMessageAction {
  type: typeof RESET_MESSAGE;
}

export type MessageAction =
  | SetMessagesAction
  | AppendMessageAction
  | SetMessagePageAction
  | SetMessageLoadingAction
  | SetMessageErrorAction
  | ResetMessageAction;

export function setMessages(
  conversationName: string,
  messages: ChatMessage[],
): SetMessagesAction {
  return {
    type: SET_MESSAGES,
    payload: { conversationName, messages },
  };
}

export function appendMessage(
  conversationName: string,
  message: ChatMessage,
): AppendMessageAction {
  return {
    type: APPEND_MESSAGE,
    payload: { conversationName, message },
  };
}

export function setMessagePage(
  conversationName: string,
  page: number,
): SetMessagePageAction {
  return {
    type: SET_MESSAGE_PAGE,
    payload: { conversationName, page },
  };
}

export function setMessageLoading(isLoading: boolean): SetMessageLoadingAction {
  return {
    type: SET_MESSAGE_LOADING,
    payload: isLoading,
  };
}

export function setMessageError(error: string | null): SetMessageErrorAction {
  return {
    type: SET_MESSAGE_ERROR,
    payload: error,
  };
}

export function resetMessage(): ResetMessageAction {
  return {
    type: RESET_MESSAGE,
  };
}
