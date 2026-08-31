'use client';

// app/notifications/page.tsx
import React from 'react';
import Link from 'next/link';
import { useOrder } from '@/store/OrderContext';

export default function NotificationsPage() {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useOrder();

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '720px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>Inbox</span>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
            Notifications
          </h1>
        </div>

        <button
          onClick={markAllNotificationsAsRead}
          className="btn btn-secondary btn-sm"
        >
          Mark all as read
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {notifications.map((notif) => (
          <div
            key={notif.id}
            onClick={() => markNotificationAsRead(notif.id)}
            className="glass-card"
            style={{
              padding: '1.25rem 1.5rem',
              background: notif.read ? '#FFFFFF' : 'rgba(212, 175, 55, 0.08)',
              borderLeft: notif.read ? '4px solid #E2E8F0' : '4px solid var(--accent)',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <h4 style={{ fontSize: '1rem', color: 'var(--primary)', margin: 0 }}>
                  {notif.title}
                </h4>
                {!notif.read && (
                  <span className="badge badge-gold" style={{ fontSize: '0.65rem', padding: '1px 5px' }}>
                    New
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0 0 0.4rem' }}>
                {notif.message}
              </p>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{notif.date}</span>
            </div>

            {notif.link && (
              <Link href={notif.link} className="btn btn-secondary btn-sm" style={{ flexShrink: 0, textDecoration: 'none' }}>
                View →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
