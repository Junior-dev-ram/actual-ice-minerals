'use client';

// src/components/Layout/MobileNavBar.tsx
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/store/CartContext';
import { useOrder } from '@/store/OrderContext';

export const MobileNavBar = () => {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { unreadNotificationCount } = useOrder();

  return (
    <nav className="mobile-nav-bar" aria-label="Mobile Navigation">
      <Link href="/" className={`nav-item ${pathname === '/' ? 'active' : ''}`}>
        <span style={{ fontSize: '1.25rem' }}>🏠</span>
        <span>Home</span>
      </Link>

      <Link href="/dashboard" className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`}>
        <span style={{ fontSize: '1.25rem' }}>💧</span>
        <span>Order</span>
      </Link>

      <Link href="/cart" className={`nav-item ${pathname === '/cart' || pathname === '/checkout' ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <span style={{ fontSize: '1.25rem' }}>🛒</span>
          {itemCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-8px',
              background: 'var(--accent)',
              color: '#0A3D62',
              fontSize: '0.65rem',
              fontWeight: 800,
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #FFFFFF',
            }}>
              {itemCount}
            </span>
          )}
        </div>
        <span>Cart</span>
      </Link>

      <Link href="/tracking" className={`nav-item ${pathname === '/tracking' ? 'active' : ''}`}>
        <span style={{ fontSize: '1.25rem' }}>📍</span>
        <span>Track</span>
      </Link>

      <Link href="/profile" className={`nav-item ${pathname === '/profile' ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <span style={{ fontSize: '1.25rem' }}>👤</span>
          {unreadNotificationCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-2px',
              right: '-4px',
              background: '#EF4444',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              border: '1px solid #FFF'
            }} />
          )}
        </div>
        <span>Profile</span>
      </Link>
    </nav>
  );
};
