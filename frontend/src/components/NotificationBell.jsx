import { useState, useEffect } from 'react';
import api from '../services/api';
import './NotificationBell.scss';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadNotifications();
    
    // Frissítés 30 másodpercenként
    const interval = setInterval(fetchUnreadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadNotifications = async () => {
    try {
      const response = await api.get('/notifications/unread');
      setNotifications(response.data);
      setUnreadCount(response.data.length);
    } catch (error) {
      console.error('Hiba az értesítések betöltése közben:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      fetchUnreadNotifications();
    } catch (error) {
      console.error('Hiba:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications([]);
      setUnreadCount(0);
      setShowDropdown(false);
    } catch (error) {
      console.error('Hiba:', error);
    }
  };

  return (
    <div className="notificationBell">
      <button 
        className="bellButton"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        🔔
        {unreadCount > 0 && (
          <span className="badge">{unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <>
          <div className="backdrop" onClick={() => setShowDropdown(false)} />
          <div className="notificationDropdown">
            <div className="dropdownHeader">
              <h3>Értesítések</h3>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="markAllButton">
                  Összes olvasva
                </button>
              )}
            </div>

            <div className="notificationList">
              {notifications.length === 0 ? (
                <div className="emptyState">Nincs új értesítés</div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className="notificationItem"
                    onClick={() => markAsRead(notif.id)}
                  >
                    <div className="notifIcon">❌</div>
                    <div className="notifContent">
                      <strong>{notif.data.message}</strong>
                      <div className="notifDetails">
                        {notif.data.pickup_address}
                      </div>
                      <div className="notifDetails">
                        {notif.data.delivery_address}
                      </div>
                      <div className="notifDetails">
                        {notif.data.recipient_name}
                      </div>
                      <div className="notifDetails">
                        {notif.data.driver_name}
                      </div>
                      <div className="notifTime">
                        {new Date(notif.created_at).toLocaleString('hu-HU')}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;