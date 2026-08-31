'use client';

// src/components/Admin/AdminNotificationBell.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/store/AuthContext';

type AdminNotification = {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  itemCount: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export const AdminNotificationBell = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) return;
    try {
      const res = await fetch('/api/admin/notifications', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (e) {
      // Ignore polling network blips
    }
  };

  // Poll notifications every 5 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id?: string) => {
    if (!user) return;
    try {
      await fetch('/api/admin/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(id ? { id } : { markAllRead: true }),
      });
      fetchNotifications();
    } catch (e) {
      console.warn('Failed to mark read');
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: isOpen ? 'var(--primary)' : '#FFFFFF',
          color: isOpen ? '#FFFFFF' : 'var(--primary)',
          border: '1px solid #CBD5E1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.25rem',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
        }}
        title="Incoming Order Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            background: '#EF4444',
            color: '#FFFFFF',
            fontSize: '0.7rem',
            fontWeight: 900,
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #FFFFFF',
            animation: 'pulse-soft 2s infinite',
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown Modal */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '52px',
          right: 0,
          width: '360px',
          maxHeight: '480px',
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 20px 40px rgba(10, 61, 98, 0.25)',
          border: '1px solid #E2E8F0',
          zIndex: 200,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Dropdown Header */}
          <div style={{
            padding: '1rem 1.25rem',
            background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', color: '#FFFFFF' }}>
                🔔 Incoming Order Alerts
              </h4>
              <div style={{ fontSize: '0.75rem', color: '#F3E5AB', marginTop: '2px' }}>
                {unreadCount} unread order notifications
              </div>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => handleMarkAsRead()}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div style={{ overflowY: 'auto', maxHeight: '380px', padding: '0.5rem 0' }}>
            {notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748B' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>No orders logged yet.</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#94A3B8' }}>
                  Real-time alerts will pop up here as customers checkout.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.read && handleMarkAsRead(n.id)}
                  style={{
                    padding: '0.85rem 1.25rem',
                    borderBottom: '1px solid #F1F5F9',
                    background: n.read ? '#FFFFFF' : '#EFF6FF',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: n.read ? '#F1F5F9' : 'rgba(10, 61, 98, 0.1)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}>
                    💧
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--primary)' }}>
                        {n.title}
                      </strong>
                      {!n.read && (
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} />
                      )}
                    </div>

                    <p style={{ fontSize: '0.8rem', color: '#475569', margin: '0 0 4px 0', lineHeight: 1.4 }}>
                      {n.message}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94A3B8' }}>
                      <span>👤 {n.customerName} ({n.customerPhone})</span>
                      <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
