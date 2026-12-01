import type { ChatMessage } from './message.types';

export interface RoomMember {
  id: number;
  name: string;
}

export interface RoomInfo {
  name: string;
  user: RoomMember[];
  chatMess: ChatMessage[];
}
