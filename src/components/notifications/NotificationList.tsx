import type { Notification } from '../../types/notification.types';
import NotificationItem from './NotificationItem';

export interface NotificationListProps {
  notifications?: Notification[];
  onMarkAsRead?: (id: string) => void;
  onSelectNotification?: (notification: Notification) => void;
}

const NotificationList = ({ notifications = [], onMarkAsRead, onSelectNotification }: NotificationListProps) => {
  if (notifications.length === 0) {
    return (
      <div className="notifications-empty">
        <span className="notifications-empty-icon">✓</span>
        <h2>Bạn đã cập nhật</h2>
        <p>Thông báo mới sẽ xuất hiện ở đây.</p>
      </div>
    );
  }

  return (
    <div className="notification-list">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
          onSelect={onSelectNotification}
        />
      ))}
    </div>
  );
};

export default NotificationList;
