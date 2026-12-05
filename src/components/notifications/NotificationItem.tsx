import type { Notification } from '../../types/notification.types';
import { Bell, MessageCircle, Users } from 'lucide-react';

export interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead?: (id: string) => void;
  onSelect?: (notification: Notification) => void;
}

const NotificationItem = ({ notification, onMarkAsRead, onSelect }: NotificationItemProps) => {
  const Icon = notification.type === 'message'
    ? MessageCircle
    : notification.type === 'friend_request' ? Users : Bell;
  const createdAt = new Date(notification.createdAt);
  const timeLabel = Number.isNaN(createdAt.getTime())
    ? ''
    : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(createdAt);

  const handleClick = () => {
    if (!notification.isRead) onMarkAsRead?.(notification.id);
    onSelect?.(notification);
  };

  return (
    <button
      type="button"
      className={`notification-item${notification.isRead ? '' : ' notification-item-unread'}`}
      onClick={handleClick}
      aria-label={`${notification.isRead ? '' : 'Chưa đọc: '}${notification.title ?? notification.content}`}
    >
      <span className="notification-icon"><Icon size={20} /></span>
      <span className="notification-body">
        <span className="notification-title">{notification.title ?? 'Thông báo'}</span>
        <span className="notification-content">{notification.content}</span>
        {timeLabel && <time className="notification-time" dateTime={notification.createdAt}>{timeLabel}</time>}
      </span>
      {!notification.isRead && <span className="notification-unread-dot" aria-label="Chưa đọc" />}
    </button>
  );
};

export default NotificationItem;
