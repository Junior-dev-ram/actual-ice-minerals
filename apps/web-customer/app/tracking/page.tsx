'use client';

// app/tracking/page.tsx
import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useOrder } from '@/store/OrderContext';

function TrackingPageContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');
  const { orders, activeOrder, getOrderById } = useOrder();

  const currentOrder = (requestedId ? getOrderById(requestedId) : null) || activeOrder || orders[0];

  if (!currentOrder) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛍️</div>
          <h2 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>No Active Orders Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Place an order for sachet water or dispenser refills to view your pickup status.
          </p>
          <Link href="/dashboard" className="btn btn-primary">
            💧 Browse Products
          </Link>
        </div>
      </div>
    );
  }

  // Pipeline stages for Pickup
  const STAGES = [
    { key: 'pending', label: 'Order Placed', icon: '📝', desc: 'Order received into queue' },
    { key: 'paid', label: 'Payment Confirmed', icon: '💳', desc: 'Payment verified' },
    { key: 'preparing', label: 'Preparing at Depot', icon: '📦', desc: 'Staff packing water items' },
    { key: 'ready_for_pickup', label: 'Ready for Pickup', icon: '🎉', desc: 'Waiting at pickup counter' },
    { key: 'completed', label: 'Picked Up', icon: '✓', desc: 'Collected by customer' },
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'pending': return 0;
      case 'paid': return 1;
      case 'preparing': return 2;
      case 'ready_for_pickup': return 3;
      case 'completed': return 4;
      default: return 0;
    }
  };

  const currentStageIdx = getStageIndex(currentOrder.status);

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '860px' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>
          Store Pickup Order Status
        </span>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: '0 0 0.4rem' }}>
          Order #{currentOrder.id}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Tracking code: <strong>{currentOrder.trackingNumber}</strong> • Placed {new Date(currentOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {/* Main Status Card */}
      <div className="glass-card" style={{ padding: '2.5rem 2rem', marginBottom: '2rem' }}>
        
        {/* Status Callout Banner */}
        <div style={{
          background: currentOrder.status === 'ready_for_pickup' ? '#ECFDF5' : currentOrder.status === 'completed' ? '#F1F5F9' : '#EFF6FF',
          border: currentOrder.status === 'ready_for_pickup' ? '2px solid #10B981' : currentOrder.status === 'completed' ? '1px solid #CBD5E1' : '1.5px solid #3B82F6',
          borderRadius: '16px',
          padding: '1.5rem',
          textAlign: 'center',
          marginBottom: '2.5rem',
        }}>
          {currentOrder.status === 'ready_for_pickup' && (
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>🎉</div>
              <h2 style={{ fontSize: '1.6rem', color: '#065F46', margin: '0 0 0.4rem' }}>
                Your Water is READY for Pickup!
              </h2>
              <p style={{ color: '#047857', fontSize: '0.95rem', margin: '0 0 1rem' }}>
                Please proceed to our Kwesimintsim Depot counter and present your Order ID: <strong>#{currentOrder.id}</strong>.
              </p>
            </div>
          )}

          {currentOrder.status === 'completed' && (
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>✅</div>
              <h2 style={{ fontSize: '1.5rem', color: 'var(--primary)', margin: '0 0 0.3rem' }}>
                Order Picked Up &amp; Completed
              </h2>
              <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0 }}>
                Thank you for choosing Actual Ice Mineral Water!
              </p>
            </div>
          )}

          {currentOrder.status !== 'ready_for_pickup' && currentOrder.status !== 'completed' && (
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>⏳</div>
              <h2 style={{ fontSize: '1.5rem', color: '#1E3A8A', margin: '0 0 0.3rem' }}>
                {currentOrder.status === 'preparing' ? 'Staff is Preparing Your Order...' : 'Order Received & Verified'}
              </h2>
              <p style={{ color: '#1E40AF', fontSize: '0.9rem', margin: 0 }}>
                Estimated ready time: <strong>~15–20 minutes</strong> from order placement. We will notify you once packed.
              </p>
            </div>
          )}
        </div>

        {/* 5-Step Visual Progress Stepper */}
        <div style={{ position: 'relative', marginBottom: '2.5rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '0.5rem',
            position: 'relative',
          }}>
            {STAGES.map((st, idx) => {
              const isPast = idx < currentStageIdx;
              const isCurrent = idx === currentStageIdx;

              return (
                <div key={st.key} style={{ textAlign: 'center', position: 'relative' }}>
                  {/* Step Bubble */}
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: isCurrent ? 'var(--primary)' : isPast ? '#10B981' : '#F1F5F9',
                    color: isCurrent || isPast ? '#FFFFFF' : '#94A3B8',
                    border: isCurrent ? '3px solid #D4AF37' : isPast ? '2px solid #10B981' : '1px solid #CBD5E1',
                    fontSize: '1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.6rem',
                    boxShadow: isCurrent ? '0 0 0 4px rgba(10, 61, 98, 0.15)' : 'none',
                    transition: 'all 0.3s ease',
                  }}>
                    {isPast ? '✓' : st.icon}
                  </div>

                  <div style={{
                    fontSize: '0.82rem',
                    fontWeight: isCurrent ? 800 : isPast ? 700 : 500,
                    color: isCurrent ? 'var(--primary)' : isPast ? '#047857' : '#94A3B8',
                    marginBottom: '2px',
                  }}>
                    {st.label}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', display: 'none' }}>
                    {st.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pickup Location & Depot Info Box */}
        <div style={{
          background: '#F8FAFC',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '1.5rem',
          marginBottom: '1.5rem',
        }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📍</span> Pickup Counter Details
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', fontSize: '0.88rem' }}>
            <div>
              <div style={{ color: '#64748B', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: 700 }}>Plant Location</div>
              <div style={{ color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>Actual Ice Mineral Co.</div>
              <div style={{ color: '#475569' }}>Kwesimintsim Highways (Opp. Risen Christ Church), Takoradi</div>
            </div>
            <div>
              <div style={{ color: '#64748B', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: 700 }}>Depot Hotline</div>
              <div style={{ color: 'var(--primary)', fontWeight: 800, marginTop: '2px', fontSize: '1rem' }}>
                <a href="tel:0244927765" style={{ color: 'var(--primary)', textDecoration: 'none' }}>024 492 7765</a>
              </div>
              <div style={{ color: '#64748B', fontSize: '0.78rem' }}>Call if you need assistance locating depot</div>
            </div>
            <div>
              <div style={{ color: '#64748B', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: 700 }}>Store Hours</div>
              <div style={{ color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>Mon – Sat: 6:00 AM – 7:00 PM</div>
              <div style={{ color: '#64748B', fontSize: '0.78rem' }}>Sunday: 8:00 AM – 4:00 PM</div>
            </div>
          </div>
        </div>

        {/* Order Items Breakdown */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '1.5rem',
        }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '1rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
            Items in This Order
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {currentOrder.items.map((i, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: '#1E293B', fontWeight: 600 }}>
                  {i.quantity}x {i.product.name}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>GH₵ {i.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{
            borderTop: '2px dashed #CBD5E1',
            paddingTop: '0.85rem',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '1.2rem',
            fontWeight: 800,
            color: 'var(--primary)',
          }}>
            <span>Total Paid</span>
            <span>GH₵ {currentOrder.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer Navigation Actions */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        <Link href="/dashboard" className="btn btn-secondary">
          ← Return to Customer Home
        </Link>
        <a href="tel:0244927765" className="btn btn-gold">
          📞 Call Depot Dispatch
        </a>
      </div>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>Loading pickup order status...</div>}>
      <TrackingPageContent />
    </Suspense>
  );
}
