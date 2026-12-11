import { ROOM_TYPE } from '../constants/app.constants';
import type { ChatListEntryRaw, Conversation } from '../types/conversation.types';
import type { RoomMember } from '../types/room.types';
import type { User } from '../types/user.types';
import { DateTimeHelper } from '../utils/datetime';
import type { ChatMessagePayload } from './messageMapper';

export function isRoomMemberPayload(value: unknown): value is RoomMember {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return typeof (value as Partial<RoomMember>).name === 'string';
}

export function createPlaceholderUser(username: string): User {
  return {
    id: username,
    fullName: username,
    email: '',
    status: 'offline',
  };
}

export function mapRoomMemberPayloadToUser(member: RoomMember): User {
  return createPlaceholderUser(member.name);
}

export function mapChatListEntryToConversation(entry: ChatListEntryRaw): Conversation {
  const isRoom = entry.type === ROOM_TYPE;

  return {
    id: `${entry.type}:${entry.name}`,
    type: isRoom ? 'group' : 'direct',
    name: entry.name,
    participants: isRoom ? [] : [createPlaceholderUser(entry.name)],
    unreadCount: 0,
    updatedAt: entry.actionTime,
  };
}

export function mapChatListToConversations(entries: ChatListEntryRaw[]): Conversation[] {
  return entries
    .map(mapChatListEntryToConversation)
    .sort((first, second) => DateTimeHelper.compareDescending(first.updatedAt, second.updatedAt));
}

export function createConversationFromBroadcast(
  payload: ChatMessagePayload,
  currentUsername: string,
): Conversation {
  const isRoom = payload.type === ROOM_TYPE;
  const partnerName = isRoom
    ? payload.to
    : (payload.name === currentUsername ? payload.to : payload.name);

  return {
    id: `${payload.type}:${partnerName}`,
    type: isRoom ? 'group' : 'direct',
    name: partnerName,
    participants: isRoom ? [] : [createPlaceholderUser(partnerName)],
    unreadCount: 0,
    updatedAt: payload.createAt ?? DateTimeHelper.now().toIsoString(),
  };
}
