'use client';

// app/dashboard/page.tsx
import React from 'react';
import Link from 'next/link';
import { PRODUCTS } from '@/lib/constants';
import { ProductCard } from '@/components/ProductCard';
import { LoyaltyCard } from '@/components/LoyaltyCard';
import { useAuth } from '@/store/AuthContext';
import { useOrder } from '@/store/OrderContext';
import { useCart } from '@/store/CartContext';

export default function DashboardPage() {
  const { user, isStaff, isAdmin } = useAuth();
  const { orders, reorder } = useOrder();
  const { itemCount } = useCart();

  const recentOrder = orders[0];

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      
      {/* Staff Portal Redirection Banner (if Admin or Staff is browsing customer area) */}
      {isStaff && (
        <div style={{
          background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
          color: '#FFFFFF',
          padding: '0.85rem 1.25rem',
          borderRadius: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.75rem',
          border: '1px solid #D4AF37',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
            <span>🛡️</span>
            <span>You are logged in as <strong>{user?.role.toUpperCase()}</strong> ({user?.name}).</span>
          </div>
          <Link href="/admin" className="btn btn-gold btn-sm" style={{ fontWeight: 800 }}>
            Go to Staff Operations Portal →
          </Link>
        </div>
      )}

      {/* Top Welcome Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span className="badge badge-gold">
              Customer Portal
            </span>
            {user && (
              <span style={{ background: '#ECFDF5', color: '#047857', border: '1px solid #6EE7B7', padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700 }}>
                ● Logged in as Customer
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
            Welcome, {user ? user.name.split(' ')[0] : 'Valued Customer'}! 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            {user?.location ? `Delivering to: ${user.location}` : 'Kwesimintsim & Takoradi Fast Mineral Water Delivery'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link href="/cart" className="btn btn-primary">
            🛒 View Cart ({itemCount})
          </Link>
          <Link href="/tracking" className="btn btn-secondary">
            📍 Track Orders
          </Link>
        </div>
      </div>

      {/* Top Grid: Loyalty Banner + Active Order Preview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.75rem',
        marginBottom: '3rem',
      }}>
        <LoyaltyCard />

        {/* Recent Order Action Card */}
        {recentOrder ? (
          <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="badge badge-blue">Recent Order</span>
                <span className="badge badge-success">● {recentOrder.status.replace(/_/g, ' ')}</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>
                Order #{recentOrder.id}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1rem' }}>
                {recentOrder.items.map((i) => `${i.quantity}x ${i.product.name.split(' ')[0]}`).join(', ')} • Total: <strong>GH₵ {recentOrder.totalAmount.toFixed(2)}</strong>
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Link href={`/tracking?id=${recentOrder.id}`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
                📍 View Status
              </Link>
              <button
                onClick={() => reorder(recentOrder.id)}
                className="btn btn-gold btn-sm"
              >
                🔁 Reorder Now
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '1.75rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Ready for Pure Hydration?</h3>
            <p style={{ color: '#64748B', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              Order sachet bags or dispenser refills with fast doorstep tricycle delivery in Takoradi.
            </p>
            <a href="#catalog" className="btn btn-primary btn-sm" style={{ alignSelf: 'center' }}>
              Browse Catalog Below
            </a>
          </div>
        )}
      </div>

      {/* Product Catalog */}
      <div id="catalog" style={{ marginBottom: '3.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', color: 'var(--primary)', margin: 0 }}>
              Water Products & Refills
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Select quantity and click Add to Cart or Fast Order
            </p>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
        }}>
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
