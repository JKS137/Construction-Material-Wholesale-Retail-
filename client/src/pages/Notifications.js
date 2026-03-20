import React, { useState, useEffect } from 'react';
import {
  FaBell, FaCheck, FaCheckDouble, FaTrash,
  FaShoppingBag, FaTag, FaTruck, FaInfoCircle,
} from 'react-icons/fa';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const typeConfig = {
  order: { icon: <FaShoppingBag size={16} />, color: '#2980b9', bg: 'rgba(41,128,185,0.1)' },
  promo: { icon: <FaTag size={16} />, color: '#e67e22', bg: 'rgba(230,126,34,0.1)' },
  delivery: { icon: <FaTruck size={16} />, color: '#27ae60', bg: 'rgba(39,174,96,0.1)' },
  info: { icon: <FaInfoCircle size={16} />, color: '#8e44ad', bg: 'rgba(142,68,173,0.1)' },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || data || []);
    } catch {
      // Use mock data for demonstration
      setNotifications([
        { _id: '1', title: 'Order Confirmed', message: 'Your order #BM001234 has been confirmed and is being processed.', type: 'order', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
        { _id: '2', title: 'Order Shipped', message: 'Your order has been shipped via Express Delivery. Track it now.', type: 'delivery', read: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
        { _id: '3', title: 'Special Offer!', message: 'Get 15% off on all cement products this week. Use code CEMENT15.', type: 'promo', read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
        { _id: '4', title: 'Account Updated', message: 'Your profile information has been updated successfully.', type: 'info', read: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    } catch {
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
    } catch {}
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read.');
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
    } catch {}
    setNotifications((prev) => prev.filter((n) => n._id !== id));
    toast.info('Notification deleted.');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const formatTime = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FaBell style={{ color: 'var(--secondary)' }} />
                Notifications
                {unreadCount > 0 && (
                  <span style={{ background: 'var(--danger)', color: 'white', fontSize: '12px', fontWeight: 700, padding: '2px 8px', borderRadius: '12px' }}>
                    {unreadCount}
                  </span>
                )}
              </h1>
              <p className="page-subtitle">{notifications.length} total, {unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <button className="btn btn-outline btn-sm" onClick={markAllAsRead}>
                <FaCheckDouble size={12} /> Mark All as Read
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        {loading ? (
          <LoadingSpinner text="Loading notifications..." />
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaBell /></div>
            <h3>No notifications</h3>
            <p>You're all caught up! We'll notify you when something important happens.</p>
          </div>
        ) : (
          <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            {notifications.map((notif) => {
              const config = typeConfig[notif.type] || typeConfig.info;
              return (
                <div
                  key={notif._id}
                  style={{
                    background: notif.read ? 'white' : 'rgba(26,82,118,0.03)',
                    border: `1px solid ${notif.read ? 'var(--border)' : 'rgba(26,82,118,0.15)'}`,
                    borderLeft: `4px solid ${notif.read ? 'var(--border)' : 'var(--primary)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: '16px 18px',
                    marginBottom: '12px',
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'flex-start',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: config.bg, color: config.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {config.icon}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: notif.read ? 600 : 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {notif.title}
                        {!notif.read && (
                          <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)', marginLeft: '8px', verticalAlign: 'middle' }} />
                        )}
                      </h4>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}>
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {notif.message}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    {!notif.read && (
                      <button
                        title="Mark as read"
                        onClick={() => markAsRead(notif._id)}
                        style={{ width: 32, height: 32, borderRadius: 'var(--radius)', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', transition: 'all 0.15s' }}
                      >
                        <FaCheck size={12} />
                      </button>
                    )}
                    <button
                      title="Delete"
                      onClick={() => deleteNotification(notif._id)}
                      style={{ width: 32, height: 32, borderRadius: 'var(--radius)', border: '1.5px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger)', transition: 'all 0.15s' }}
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
