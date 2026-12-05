import { PEOPLE_TYPE, ROOM_TYPE, SEND_CHAT_TYPE_PEOPLE, SEND_CHAT_TYPE_ROOM } from '../constants/app.constants';
import { SOCKET_EVENTS } from '../constants/socket.constants';
import type { Conversation } from '../types/conversation.types';
import type { ChatMessage, Message } from '../types/message.types';
import type { SocketResponse } from '../types/socket.types';
import { ensureAuthenticated, getAuthSession } from './authSevices';
import { sendSocket, sendSocketOneWay } from './websocket.service';

interface RoomHistoryResponse {
  chatMEs?: ChatMessage[];
  chatMes?: ChatMessage[];
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<ChatMessage>;
  return typeof item.name === 'string' && typeof item.to === 'string'
    && typeof item.mes === 'string' && typeof item.createAt === 'string';
}

export function mapChatMessage(message: ChatMessage, conversation: Conversation): Message {
  return {
    id: String(message.id ?? `${message.name}-${message.createAt}-${message.mes}`),
    conversationId: conversation.id,
    senderId: message.name,
    content: message.mes,
    type: 'text',
    status: 'sent',
    createdAt: message.createAt,
  };
}

export async function getConversationMessages(conversation: Conversation, page = 1): Promise<Message[]> {
  await ensureAuthenticated();
  if (conversation.name === undefined) return [];

  const isRoom = conversation.type === 'group';
  const event = isRoom ? SOCKET_EVENTS.GET_ROOM_CHAT_MES : SOCKET_EVENTS.CHAT_PEOPLE_GET_MES;
  const data = await sendSocket<ChatMessage[] | RoomHistoryResponse>(event, {
    name: conversation.name,
    page,
  });

  let rawMessages: ChatMessage[] = [];
  if (Array.isArray(data)) {
    rawMessages = data.filter(isChatMessage);
  } else if (typeof data === 'object' && data !== null) {
    const roomData = data as RoomHistoryResponse;
    rawMessages = (roomData.chatMEs ?? roomData.chatMes ?? []).filter(isChatMessage);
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
    createdAt: new Date().toISOString(),
  };
}

export function mapIncomingChatResponse(
  response: SocketResponse,
  conversations: Conversation[],
): Message | null {
  if (response.event !== SOCKET_EVENTS.SEND_CHAT || response.status !== 'success'
    || !isChatMessage(response.data)) return null;
  const raw = response.data;
  const apiType = raw.type;
  const conversation = conversations.find((item) =>
    (apiType === ROOM_TYPE && item.type === 'group' && item.name === raw.to)
      || (apiType === PEOPLE_TYPE && item.type === 'direct'
        && (item.name === raw.name || item.name === raw.to)),
  );
  return conversation === undefined ? null : mapChatMessage(raw, conversation);
}
