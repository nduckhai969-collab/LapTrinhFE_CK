import type { Conversation } from '../types/conversation.types';

const STORAGE_PREFIX = 'connectchat_started_conversations:';

function storageKey(username: string): string {
  return `${STORAGE_PREFIX}${username.toLowerCase()}`;
}

export function loadStartedConversations(username: string): Conversation[] {
  try {
    const value = localStorage.getItem(storageKey(username));
    if (value === null) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Conversation =>
      typeof item === 'object' && item !== null
        && typeof item.id === 'string'
        && item.type === 'direct'
        && typeof item.name === 'string'
        && Array.isArray(item.participants)
        && typeof item.updatedAt === 'string',
    );
  } catch {
    return [];
  }
}

export function saveStartedConversation(username: string, conversation: Conversation): void {
  if (conversation.type !== 'direct' || conversation.name === undefined) return;
  const current = loadStartedConversations(username);
  const next = [
    conversation,
    ...current.filter((item) => item.name?.toLowerCase() !== conversation.name?.toLowerCase()),
  ];
  try {
    localStorage.setItem(storageKey(username), JSON.stringify(next));
  } catch {
    // The active chat can continue even if browser storage is unavailable.
  }
}
