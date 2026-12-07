import { SOCKET_EVENTS } from '../constants/socket.constants';
import type { RoomInfo } from '../types/room.types';
import { ensureAuthenticated } from './authService';
import { sendSocket } from './websocketService';

export const createRoom = async (name: string): Promise<RoomInfo> => {
  await ensureAuthenticated();
  const roomName = name.trim();
  if (roomName === '') {
    throw new Error('Tên phòng không được để trống.');
  }
  return sendSocket<RoomInfo>(SOCKET_EVENTS.CREATE_ROOM, { name: roomName });
};
