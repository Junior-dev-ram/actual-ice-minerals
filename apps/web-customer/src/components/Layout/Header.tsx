'use client';

// src/components/Layout/Header.tsx
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/store/CartContext';
import { useAuth } from '@/store/AuthContext';
import { COMPANY_INFO } from '@/lib/constants';

export const Header = () => {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user, isStaff, isAdmin, isCustomer, logout } = useAuth();

  const isAdminOrStaff = isAdmin || isStaff;
  // Show the storefront-preview banner when admin/staff are browsing customer pages
  const isOnCustomerPage = !pathname.startsWith('/admin');
  const showPreviewBanner = isAdminOrStaff && isOnCustomerPage;

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 90,
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
    }}>

      {/* ── Admin Storefront Preview Banner ── */}
      {showPreviewBanner && (
        <div style={{
          background: 'linear-gradient(90deg, #1E3A5F 0%, #0A3D62 100%)',
          borderBottom: '2px solid #D4AF37',
          padding: '0.45rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.25rem',
          fontSize: '0.8rem',
          color: '#F3E5AB',
          fontWeight: 600,
        }}>
          <span>
            🛡️ <strong style={{ color: '#FFFFFF' }}>{isAdmin ? 'Admin' : 'Staff'}: {user?.name}</strong>
            &nbsp;— You are previewing the Customer Storefront
          </span>
          <Link
            href="/admin"
            style={{
              background: '#D4AF37',
              color: '#0A3D62',
              padding: '0.2rem 0.75rem',
              borderRadius: '6px',
              fontWeight: 800,
              fontSize: '0.75rem',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            ← Return to Admin Portal
          </Link>
        </div>
      )}

      {/* ── Slim Top Info Bar (contact + delivery badge) — shown to customers/guests only ── */}
      {!isAdminOrStaff && (
        <div style={{
          background: 'linear-gradient(90deg, #0A3D62 0%, #1E6091 100%)',
          color: '#FFFFFF',
          padding: '0.35rem 1rem',
          fontSize: '0.78rem',
        }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>📍 <strong>Kwesimintsim Hwy</strong>, Takoradi</span>
              <span style={{ opacity: 0.5 }}>|</span>
              <span>
                📞{' '}
                <a href={`tel:${COMPANY_INFO.altPhone}`} style={{ color: '#F3E5AB', fontWeight: 600 }}>
                  {COMPANY_INFO.altPhone}
                </a>
              </span>
            </div>
            <span style={{ background: 'rgba(212,175,55,0.25)', color: '#F3E5AB', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 700 }}>
              ⚡ FAST KWESIMINTSIM STORE PICKUP
            </span>
          </div>
        </div>
      )}

      {/* ── Main Navbar ── */}
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '68px',
      }}>

        {/* Brand Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            overflow: 'hidden',
            background: '#FFFFFF',
            boxShadow: '0 4px 12px rgba(10, 61, 98, 0.12)',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <img
              src="/brand/actual-ice-logo.png"
              alt="Actual Ice Mineral Water Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1 }}>
              ACTUAL ICE
            </div>
            <div style={{ fontSize: '0.68rem', color: '#B8972E', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Mineral Water Co.
            </div>
          </div>
        </Link>

        {/* Desktop Navigation — customer nav only; admin nav is inside /admin */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link
            href="/"
            style={{
              fontWeight: 600,
              color: pathname === '/' ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: pathname === '/' ? '2px solid var(--accent)' : 'none',
              paddingBottom: '4px',
              textDecoration: 'none',
              fontSize: '0.9rem',
            }}
          >
            Storefront
          </Link>

          {/* Customer Portal only shown to actual customers (not admin/staff) */}
          {(!user || isCustomer) && (
            <Link
              href="/dashboard"
              style={{
                fontWeight: 600,
                color: pathname === '/dashboard' ? 'var(--primary)' : 'var(--text-muted)',
                borderBottom: pathname === '/dashboard' ? '2px solid var(--accent)' : 'none',
                paddingBottom: '4px',
                textDecoration: 'none',
                fontSize: '0.9rem',
              }}
            >
              My Orders
            </Link>
          )}

          <Link
            href="/tracking"
            style={{
              fontWeight: 600,
              color: pathname === '/tracking' ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: pathname === '/tracking' ? '2px solid var(--accent)' : 'none',
              paddingBottom: '4px',
              textDecoration: 'none',
              fontSize: '0.9rem',
            }}
          >
            Live Tracking
          </Link>

          {(!user || isCustomer) && (
            <Link
              href="/referrals"
              style={{
                fontWeight: 600,
                color: pathname === '/referrals' ? 'var(--primary)' : 'var(--text-muted)',
                borderBottom: pathname === '/referrals' ? '2px solid var(--accent)' : 'none',
                paddingBottom: '4px',
                textDecoration: 'none',
                fontSize: '0.9rem',
              }}
            >
              Rewards
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>

          {/* Notification bell — customers get order-status bell, admin/staff gets admin bell */}
          {user && (
            <Link
              href={isAdminOrStaff ? '/admin' : '/notifications'}
              title={isAdminOrStaff ? 'Admin Notifications' : 'Order Notifications'}
              style={{
                position: 'relative',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: isAdminOrStaff ? 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)' : '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isAdminOrStaff ? '#F3E5AB' : 'var(--primary)',
                fontSize: '1rem',
                textDecoration: 'none',
                boxShadow: isAdminOrStaff ? '0 2px 8px rgba(10,61,98,0.25)' : 'none',
              }}
            >
              {isAdminOrStaff ? '🛡️' : '🔔'}
            </Link>
          )}

          {/* Cart — shown to customers + guests only */}
          {!isAdminOrStaff && (
            <Link
              href="/cart"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '10px',
                fontSize: '0.88rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                textDecoration: 'none',
                background: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              <span>🛒</span>
              <span>Cart</span>
              {itemCount > 0 && (
                <span style={{
                  background: 'var(--accent)',
                  color: '#0A3D62',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '0.1rem 0.45rem',
                  borderRadius: '999px',
                  minWidth: '18px',
                  textAlign: 'center',
                }}>
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {/* User profile pill */}
          {user ? (
  <>
    <Link
      href={isAdminOrStaff ? '/admin' : '/profile'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.45rem',
        background: isAdminOrStaff ? 'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 100%)' : '#F8FAFC',
        border: isAdminOrStaff ? '1px solid #B8972E' : '1px solid #E2E8F0',
        padding: '0.35rem 0.75rem',
        borderRadius: '10px',
        cursor: 'pointer',
        textDecoration: 'none',
      }}
    >
      <div style={{
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        overflow: 'hidden',
        background: '#FFFFFF',
        border: isAdminOrStaff ? '1px solid #B8972E' : '1px solid #E2E8F0',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <img
            src="/brand/actual-ice-logo.png"
            alt="profile"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isAdminOrStaff ? '#0A3D62' : 'var(--text-main)' }}>
          {user.name.split(' ')[0]}
        </span>
        {isAdminOrStaff && (
          <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#6B4E0A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {isAdmin ? 'Admin' : 'Staff'}
          </span>
        )}
      </div>
    </Link>
    <button
      onClick={logout}
      style={{
        background: '#E53E3E',
        color: '#FFFFFF',
        border: 'none',
        borderRadius: '6px',
        padding: '0.35rem 0.75rem',
        fontSize: '0.85rem',
        cursor: 'pointer',
        marginLeft: '0.5rem',
      }}
    >
      Logout
    </button>
  </>
) : (
  <Link href="/auth/signin" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
    Sign In
  </Link>
)}

        </div>
      </div>
    </header>
  );
};
