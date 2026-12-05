import type { Notification } from '../../types/notification.types';

export const SET_NOTIFICATIONS = 'notification/SET_NOTIFICATIONS';
export const ADD_NOTIFICATION = 'notification/ADD_NOTIFICATION';
export const MARK_NOTIFICATION_READ = 'notification/MARK_NOTIFICATION_READ';
export const MARK_ALL_NOTIFICATIONS_READ = 'notification/MARK_ALL_NOTIFICATIONS_READ';
export const CLEAR_NOTIFICATIONS = 'notification/CLEAR_NOTIFICATIONS';

export type NotificationAction =
  | { type: typeof SET_NOTIFICATIONS; payload: Notification[] }
  | { type: typeof ADD_NOTIFICATION; payload: Notification }
  | { type: typeof MARK_NOTIFICATION_READ; payload: string }
  | { type: typeof MARK_ALL_NOTIFICATIONS_READ }
  | { type: typeof CLEAR_NOTIFICATIONS };

export const setNotifications = (items: Notification[]): NotificationAction => ({ type: SET_NOTIFICATIONS, payload: items });
export const addNotification = (item: Notification): NotificationAction => ({ type: ADD_NOTIFICATION, payload: item });
export const markNotificationRead = (id: string): NotificationAction => ({ type: MARK_NOTIFICATION_READ, payload: id });
export const markAllNotificationsRead = (): NotificationAction => ({ type: MARK_ALL_NOTIFICATIONS_READ });
export const clearNotifications = (): NotificationAction => ({ type: CLEAR_NOTIFICATIONS });
