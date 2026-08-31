'use client';

// app/cart/page.tsx
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/store/CartContext';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    totalAmount,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '500px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🛒</div>
          <h2 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            Your Cart is Empty
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Looks like you haven&apos;t added any mineral water bags or dispenser refills yet.
          </p>
          <Link href="/dashboard" className="btn btn-primary btn-lg">
            💧 Browse Products & Refills
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>Checkout Bag</span>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
          Shopping Cart ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
        </h1>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2.5rem',
        alignItems: 'flex-start',
      }}>
        {/* Left Col: Cart Item List */}
        <div>
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>Order Items</span>
              <button
                onClick={clearCart}
                style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Clear Cart
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {items.map(({ product, quantity, subtotal: itemSubtotal, selectedOption }) => (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    paddingBottom: '1.25rem',
                    borderBottom: '1px solid #F1F5F9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      position: 'relative',
                      width: '64px',
                      height: '64px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: '#E2E8F0',
                      flexShrink: 0
                    }}>
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="64px"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1rem', color: 'var(--primary)', margin: '0 0 0.2rem' }}>
                        {product.name}
                      </h4>
                      {selectedOption && (
                        <span className="badge badge-blue" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', marginBottom: '0.2rem' }}>
                          {selectedOption}
                        </span>
                      )}
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {product.priceFormatted}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Counter & Subtotal */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div className="counter-box">
                      <button
                        type="button"
                        className="counter-btn"
                        style={{ width: '28px', height: '28px', fontSize: '1rem' }}
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                      >
                        -
                      </button>
                      <span className="counter-val" style={{ minWidth: '32px', fontSize: '0.95rem' }}>
                        {quantity}
                      </span>
                      <button
                        type="button"
                        className="counter-btn"
                        style={{ width: '28px', height: '28px', fontSize: '1rem' }}
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ textAlign: 'right', minWidth: '75px' }}>
                      <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                        GH₵ {itemSubtotal.toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeItem(product.id)}
                        style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '0.75rem', cursor: 'pointer', padding: 0 }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Store Pickup Info */}
          <div className="glass-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem', background: '#F0FDF4', border: '1.5px solid #86EFAC' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.6rem' }}>🏭</span>
              <div>
                <div style={{ fontWeight: 800, color: '#166534', fontSize: '0.95rem' }}>Store Pickup — FREE</div>
                <div style={{ fontSize: '0.78rem', color: '#15803D' }}>Kwesimintsim Highways (Opp. Risen Christ Church), Takoradi</div>
                <div style={{ fontSize: '0.75rem', color: '#166534', marginTop: '0.2rem' }}>⏱ Ready in ~15–20 mins after order confirmation</div>
              </div>
              <span style={{ marginLeft: 'auto', background: '#10B981', color: '#fff', fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.55rem', borderRadius: '6px' }}>FREE</span>
            </div>
          </div>
        </div>

        {/* Right Col: Order Summary Card */}
        <div style={{ position: 'sticky', top: '90px' }}>
          <div className="glass-card" style={{ padding: '1.75rem', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              Order Summary
            </h3>

            {/* Price breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Subtotal</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>GH₵ {subtotal.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Store Pickup</span>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>FREE</span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '2px dashed #CBD5E1',
                paddingTop: '0.85rem',
                marginTop: '0.25rem',
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--primary)'
              }}>
                <span>Total Due</span>
                <span>GH₵ {totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Proceed to Checkout Button */}
            <button
              onClick={() => router.push('/checkout')}
              className="btn btn-gold"
              style={{ width: '100%', fontSize: '1.05rem', padding: '1rem', marginBottom: '1rem' }}
            >
              Proceed to Checkout →
            </button>

            <Link
              href="/dashboard"
              style={{ display: 'block', textAlign: 'center', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}
            >
              ← Add More Products
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
