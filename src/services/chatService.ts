import { PEOPLE_TYPE, ROOM_TYPE, SEND_CHAT_TYPE_PEOPLE, SEND_CHAT_TYPE_ROOM } from '../constants/app.constants';
import { SOCKET_EVENTS } from '../constants/socket.constants';
import type { Conversation } from '../types/conversation.types';
import type { ChatMessage, Message } from '../types/message.types';
import type { SocketResponse } from '../types/socket.types';
import { ensureAuthenticated, getAuthSession } from './authService';
import { sendSocket, sendSocketOneWay } from './websocketService';
import { DateTimeHelper } from '../utils/datetime';

interface RoomHistoryResponse {
  chatData?: ChatMessage[];
  chatMess?: ChatMessage[];
}

type ChatMessageSource = Omit<ChatMessage, 'id' | 'createAt'> & {
  id?: number | string;
  createAt?: string;
};

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<ChatMessage>;
  return typeof item.name === 'string' && typeof item.to === 'string'
    && typeof item.mes === 'string' && typeof item.createAt === 'string';
}

function isBroadcastChatMessage(value: unknown): value is ChatMessageSource {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<ChatMessageSource>;
  return typeof item.name === 'string' && typeof item.to === 'string'
    && typeof item.mes === 'string'
    && (item.type === ROOM_TYPE || item.type === PEOPLE_TYPE);
}

export function mapChatMessage(source: ChatMessageSource, conversation: Conversation): Message {
  const createdAt = source.createAt ?? DateTimeHelper.now().toIsoString();
  return {
    id: String(source.id ?? `${source.name}-${createdAt}-${source.mes}`),
    conversationId: conversation.id,
    senderId: source.name,
    content: source.mes,
    type: 'text',
    status: 'sent',
    createdAt,
  };
}

export async function getConversationMessages(conversation: Conversation, page = 1): Promise<Message[]> {
  await ensureAuthenticated();
  if (conversation.name === undefined) return [];

  const isRoom = conversation.type === 'group';
  const event = isRoom ? SOCKET_EVENTS.GET_ROOM_CHAT_MES : SOCKET_EVENTS.GET_PEOPLE_CHAT_MES;
  const data = await sendSocket<ChatMessage[] | RoomHistoryResponse>(event, {
    name: conversation.name,
    page,
  });

  let rawMessages: ChatMessage[] = [];
  if (Array.isArray(data)) {
    rawMessages = data.filter(isChatMessage);
  } else if (typeof data === 'object' && data !== null) {
    const roomData = data as RoomHistoryResponse;
    rawMessages = (roomData.chatData ?? roomData.chatMess ?? []).filter(isChatMessage);
  }
  return rawMessages.map((message) => mapChatMessage(message, conversation));
}

export async function sendConversationMessage(
  conversation: Conversation,
  content: string,
): Promise<Message> {
  await ensureAuthenticated();
  if (conversation.name === undefined) throw new Error('Cuộc trò chuyện chưa có tên hợp lệ.');
  const type = conversation.type === 'group' ? SEND_CHAT_TYPE_ROOM : SEND_CHAT_TYPE_PEOPLE;
  await sendSocketOneWay(SOCKET_EVENTS.SEND_CHAT, {
    type,
    to: conversation.name,
    mes: content,
  });
  const session = getAuthSession();
  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    conversationId: conversation.id,
    senderId: session?.username ?? '',
    content,
    type: 'text',
    status: 'sent',
    createdAt: DateTimeHelper.now().toIsoString(),
  };
}

export interface IncomingChat {
  message: Message;
  conversation: Conversation;
  isKnownConversation: boolean;
}

export function mapIncomingChatResponse(
  response: SocketResponse,
  conversations: Conversation[],
): IncomingChat | null {
  if (response.event !== SOCKET_EVENTS.SEND_CHAT || response.status !== 'success'
    || !isBroadcastChatMessage(response.data)) return null;

  const raw = response.data;
  const isRoom = raw.type === ROOM_TYPE;
  const knownConversation = conversations.find((item) =>
    (isRoom && item.type === 'group' && item.name === raw.to)
      || (!isRoom && item.type === 'direct'
        && (item.name === raw.name || item.name === raw.to)),
  );

  if (knownConversation !== undefined) {
    return {
      message: mapChatMessage(raw, knownConversation),
      conversation: knownConversation,
      isKnownConversation: true,
    };
  }

  const currentUsername = getAuthSession()?.username ?? '';
  const partnerName = isRoom ? raw.to : (raw.name === currentUsername ? raw.to : raw.name);
  const newConversation: Conversation = {
    id: `${raw.type}:${partnerName}`,
    type: isRoom ? 'group' : 'direct',
    name: partnerName,
    participants: isRoom
      ? []
      : [{ id: partnerName, fullName: partnerName, email: '', status: 'offline' }],
    unreadCount: 0,
    updatedAt: raw.createAt ?? DateTimeHelper.now().toIsoString(),
  };
  return {
    message: mapChatMessage(raw, newConversation),
    conversation: newConversation,
    isKnownConversation: false,
  };
}
