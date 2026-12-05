import type { RoomInfo, RoomMember } from '../../types/room.types';
import {
  RESET_ROOM,
  SET_ROOM_ERROR,
  SET_ROOM_INFO,
  SET_ROOM_LOADING,
  SET_ROOM_MEMBERS,
} from './roomActionTypes';

export interface SetRoomInfoAction {
  type: typeof SET_ROOM_INFO;
  payload: RoomInfo | null;
}

export interface SetRoomMembersAction {
  type: typeof SET_ROOM_MEMBERS;
  payload: RoomMember[];
}

export interface SetRoomLoadingAction {
  type: typeof SET_ROOM_LOADING;
  payload: boolean;
}

export interface SetRoomErrorAction {
  type: typeof SET_ROOM_ERROR;
  payload: string | null;
}

export interface ResetRoomAction {
  type: typeof RESET_ROOM;
}

export type RoomAction =
  | SetRoomInfoAction
  | SetRoomMembersAction
  | SetRoomLoadingAction
  | SetRoomErrorAction
  | ResetRoomAction;

export function setRoomInfo(roomInfo: RoomInfo | null): SetRoomInfoAction {
  return {
    type: SET_ROOM_INFO,
    payload: roomInfo,
  };
}

export function setRoomMembers(members: RoomMember[]): SetRoomMembersAction {
  return {
    type: SET_ROOM_MEMBERS,
    payload: members,
  };
}

export function setRoomLoading(isLoading: boolean): SetRoomLoadingAction {
  return {
    type: SET_ROOM_LOADING,
    payload: isLoading,
  };
}

export function setRoomError(error: string | null): SetRoomErrorAction {
  return {
    type: SET_ROOM_ERROR,
    payload: error,
  };
}

export function resetRoom(): ResetRoomAction {
  return {
    type: RESET_ROOM,
  };
}
