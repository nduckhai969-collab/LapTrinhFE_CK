import type { RoomInfo, RoomMember } from '../../types/room.types';
import {
  RESET_ROOM,
  SET_ROOM_ERROR,
  SET_ROOM_INFO,
  SET_ROOM_LOADING,
  SET_ROOM_MEMBERS,
} from './roomActionTypes';
import type { RoomAction } from './roomActions';

export interface RoomState {
  roomInfo: RoomInfo | null;
  members: RoomMember[];
  isLoading: boolean;
  error: string | null;
}

export const initialRoomState: RoomState = {
  roomInfo: null,
  members: [],
  isLoading: false,
  error: null,
};

export function roomReducer(
  state: RoomState = initialRoomState,
  action: RoomAction,
): RoomState {
  switch (action.type) {
    case SET_ROOM_INFO:
      return {
        ...state,
        roomInfo: action.payload,
      };

    case SET_ROOM_MEMBERS:
      return {
        ...state,
        members: action.payload,
      };

    case SET_ROOM_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case SET_ROOM_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case RESET_ROOM:
      return initialRoomState;

    default:
      return state;
  }
}
