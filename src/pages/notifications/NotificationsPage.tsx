import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, Trash2 } from 'lucide-react';
import NotificationList from '../../components/notifications/NotificationList';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import {
  clearNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../store/notification/notificationActions';
import { writeNotifications } from '../../services/notificationService';
import type { Notification } from '../../types/notification.types';
import './notifications.css';

const NotificationsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notifications = useAppSelector((state) => state.notification.items);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const visibleNotifications = useMemo(
    () => showUnreadOnly ? notifications.filter((notification) => !notification.isRead) : notifications,
    [notifications, showUnreadOnly],
  );

  const handleMarkRead = (id: string) => {
    const updated = notifications.map((item) => item.id === id ? { ...item, isRead: true } : item);
    writeNotifications(updated);
    dispatch(markNotificationRead(id));
  };

  const handleMarkAllRead = () => {
    const updated = notifications.map((item) => ({ ...item, isRead: true }));
    writeNotifications(updated);
    dispatch(markAllNotificationsRead());
  };

  const handleClear = () => {
    writeNotifications([]);
    dispatch(clearNotifications());
  };

  const handleSelectNotification = (notification: Notification) => {
    const conversationId = notification.data?.conversationId;
    if (notification.type === 'message' && conversationId !== undefined) {
      navigate('/chat', { state: { notificationConversationId: conversationId } });
    }
  };

  return (
    <section className="notifications-page">
      <header className="notifications-header">
        <div>
          <p className="notifications-eyebrow">HỘP THÔNG BÁO</p>
          <h1>Thông báo</h1>
          <p className="notifications-subtitle">
            {unreadCount > 0 ? `Bạn có ${unreadCount} thông báo chưa đọc.` : 'Bạn đã đọc hết thông báo.'}
          </p>
        </div>
        <div className="notifications-actions">
          {unreadCount > 0 && (
            <button type="button" className="notification-action" onClick={handleMarkAllRead}>
              <CheckCheck size={17} /> Đánh dấu đã đọc
            </button>
          )}
          {notifications.length > 0 && (
            <button type="button" className="notification-action notification-action-clear" onClick={handleClear}>
              <Trash2 size={17} /> Xóa tất cả
            </button>
          )}
        </div>
      </header>

      <div className="notifications-card">
        <div className="notifications-toolbar">
          <div>
            <h2>Gần đây</h2>
            <span>{notifications.length} thông báo</span>
          </div>
          <button
            type="button"
            className={`notification-filter${showUnreadOnly ? ' active' : ''}`}
            aria-pressed={showUnreadOnly}
            onClick={() => setShowUnreadOnly((current) => !current)}
          >
            Chưa đọc{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </button>
        </div>
        <NotificationList
          notifications={visibleNotifications}
          onMarkAsRead={handleMarkRead}
          onSelectNotification={handleSelectNotification}
        />
      </div>
    </section>
  );
};

export default NotificationsPage;
