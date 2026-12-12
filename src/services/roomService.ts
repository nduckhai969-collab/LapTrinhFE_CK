import { SOCKET_EVENTS } from '../constants/socket.constants';
import type { RoomInfo } from '../types/room.types';
import { ensureAuthenticated } from './authService';
import { sendSocket } from './websocketService';

class RoomService {
  public async createRoom(name: string): Promise<RoomInfo> {
    await ensureAuthenticated();
    return sendSocket<RoomInfo>(SOCKET_EVENTS.CREATE_ROOM, {
      name: this.normalizeRoomName(name),
    });
  }

  public async joinRoom(name: string): Promise<RoomInfo> {
    await ensureAuthenticated();
    return sendSocket<RoomInfo>(SOCKET_EVENTS.JOIN_ROOM, {
      name: this.normalizeRoomName(name),
    });
  }

  public async leaveRoom(name: string): Promise<void> {
    await ensureAuthenticated();
    await sendSocket(SOCKET_EVENTS.OUT_ROOM, { name: this.normalizeRoomName(name) });
  }

  private normalizeRoomName(name: string): string {
    const trimmedName = name.trim();
    if (trimmedName === '') {
      throw new Error('Tên phòng không được để trống.');
    }
    return trimmedName;
  }
}

export const roomService = new RoomService();
