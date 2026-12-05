import type { Notification } from '../../types/notification.types';
import type { NotificationAction } from './notificationActions';
import {
  ADD_NOTIFICATION,
  CLEAR_NOTIFICATIONS,
  MARK_ALL_NOTIFICATIONS_READ,
  MARK_NOTIFICATION_READ,
  SET_NOTIFICATIONS,
} from './notificationActions';

export interface NotificationState {
  items: Notification[];
}

const initialState: NotificationState = { items: [] };

export function notificationReducer(
  state: NotificationState = initialState,
  action: NotificationAction,
): NotificationState {
  switch (action.type) {
    case SET_NOTIFICATIONS:
      return { ...state, items: action.payload };
    case ADD_NOTIFICATION:
      return state.items.some((item) => item.id === action.payload.id)
        ? state
        : { ...state, items: [action.payload, ...state.items] };
    case MARK_NOTIFICATION_READ:
      return {
        ...state,
        items: state.items.map((item) => item.id === action.payload ? { ...item, isRead: true } : item),
      };
    case MARK_ALL_NOTIFICATIONS_READ:
      return { ...state, items: state.items.map((item) => ({ ...item, isRead: true })) };
    case CLEAR_NOTIFICATIONS:
      return { ...state, items: [] };
    default:
      return state;
  }
}
