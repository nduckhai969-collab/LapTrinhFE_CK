import type { Notification } from '../types/notification.types';
import { DateTimeHelper } from '../utils/datetime';

const STORAGE_KEY = 'connectchat_notifications';

export interface IncomingChatData {
  id?: number | string;
  name: string;
  to: string;
  mes: string;
  createAt?: string;
  type: 0 | 1;
}

export function readNotifications(): Notification[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === null) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Notification =>
      typeof item === 'object' && item !== null
        && typeof item.id === 'string'
        && typeof item.content === 'string'
        && typeof item.isRead === 'boolean',
    );
  } catch {
    return [];
  }
}

export function writeNotifications(items: Notification[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be unavailable in private browsing or when the quota is full.
  }
}

export function saveNotification(item: Notification): Notification[] {
  const current = readNotifications();
  if (current.some((notification) => notification.id === item.id)) return current;
  const next = [item, ...current].slice(0, 200);
  writeNotifications(next);
  return next;
}

export function isIncomingChatData(value: unknown): value is IncomingChatData {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<IncomingChatData>;
  return typeof item.name === 'string' && typeof item.to === 'string'
    && typeof item.mes === 'string' && (item.type === 0 || item.type === 1);
}

export function createChatNotification(
  chat: IncomingChatData,
  currentUsername: string,
): Notification | null {
  if (chat.name === currentUsername) return null;
  const isRoom = chat.type === 1;
  const conversationName = isRoom ? chat.to : chat.name;
  return {
    id: `message-${String(chat.id ?? `${chat.name}-${chat.to}-${chat.createAt ?? chat.mes}`)}`,
    userId: currentUsername,
    type: 'message',
    title: isRoom ? `Tin nhắn mới trong ${chat.to}` : `Tin nhắn từ ${chat.name}`,
    content: chat.mes,
    isRead: false,
    createdAt: chat.createAt ?? DateTimeHelper.now().toIsoString(),
    data: {
      conversationId: `${chat.type}:${conversationName}`,
      senderId: chat.name,
    },
  };
}
