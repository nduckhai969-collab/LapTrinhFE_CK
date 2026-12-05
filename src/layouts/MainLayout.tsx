import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Navigation from '../components/layout/Navigation';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { addNotification, setNotifications } from '../store/notification/notificationActions';
import { getAuthSession, ensureAuthenticated } from '../services/authSevices';
import { onSocketMessage } from '../services/websocket.service';
import { SOCKET_EVENTS } from '../constants/socket.constants';
import { createChatNotification, isIncomingChatData, readNotifications, saveNotification } from '../services/notificationService';

const MainLayout = () => {
  const dispatch = useAppDispatch();
  const notifications = useAppSelector((state) => state.notification.items);

  useEffect(() => {
    const savedNotifications = readNotifications();
    dispatch(setNotifications(savedNotifications));

    const unsubscribe = onSocketMessage((response) => {
      const session = getAuthSession();
      if (response.event !== SOCKET_EVENTS.SEND_CHAT || response.status !== 'success'
        || session === null || !isIncomingChatData(response.data)) return;
      const notification = createChatNotification(response.data, session.username);
      if (notification !== null) {
        saveNotification(notification);
        dispatch(addNotification(notification));
      }
    });

    if (getAuthSession() !== null) {
      void ensureAuthenticated().catch(() => undefined);
    }
    return unsubscribe;
  }, [dispatch]);

  const unreadNotificationsCount = notifications.reduce(
    (count, notification) => count + (notification.isRead ? 0 : 1),
    0,
  );

  return (
    <div className="main-layout">
      <Header />
      <div className="layout-body">
        <Navigation unreadNotificationsCount={unreadNotificationsCount} />
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
