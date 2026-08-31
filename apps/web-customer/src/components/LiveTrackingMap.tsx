'use client';

// src/components/LiveTrackingMap.tsx
// NOTE: This component is superseded by the order tracking stepper in app/tracking/page.tsx
// Kept as a type-safe stub in case it is imported anywhere.
import React from 'react';
import { Order, OrderStatus } from '@/types';

interface LiveTrackingMapProps {
  order: Order;
  onStatusChange?: (status: OrderStatus) => void;
}

export const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({ order }) => {
  const steps: { label: string; key: OrderStatus; icon: string }[] = [
    { label: 'Order Placed', key: 'pending', icon: '📝' },
    { label: 'Payment Confirmed', key: 'paid', icon: '💳' },
    { label: 'Being Prepared', key: 'preparing', icon: '💧' },
    { label: 'Ready for Pickup', key: 'ready_for_pickup', icon: '🏭' },
    { label: 'Picked Up', key: 'completed', icon: '🎉' },
  ];

  const getStepIndex = (status: OrderStatus): number => {
    const idx = steps.findIndex((s) => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = getStepIndex(order.status);

  return (
    <div className="glass-card" style={{ padding: '1.75rem', overflow: 'hidden' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>
            Order Status
          </span>
          <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)', margin: 0 }}>
            Order #{order.id}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Tracking No: <strong>{order.trackingNumber}</strong>
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span className="badge badge-blue" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
            ⏱️ {order.status === 'completed' ? 'Completed' : (order.estimatedReadyTime || 'Est. 15–20 mins')}
          </span>
          <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.3rem' }}>
            📍 {order.pickupLocation || 'Kwesimintsim Highways, Takoradi'}
          </div>
        </div>
      </div>

      {/* Step Progression Bar */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', position: 'relative' }}>
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;

            return (
              <div key={step.key} style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  margin: '0 auto 0.4rem',
                  background: isCompleted ? 'var(--primary)' : '#E2E8F0',
                  color: isCompleted ? '#FFFFFF' : '#94A3B8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  border: isCurrent ? '3px solid var(--accent)' : 'none',
                  boxShadow: isCurrent ? '0 0 14px rgba(212, 175, 55, 0.6)' : 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {step.icon}
                </div>
                <div style={{
                  fontSize: '0.7rem',
                  fontWeight: isCompleted ? 700 : 500,
                  color: isCompleted ? 'var(--primary)' : '#94A3B8',
                  lineHeight: 1.2
                }}>
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pickup Location Graphic */}
      <div style={{
        position: 'relative',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
        border: '1.5px solid #86EFAC',
        padding: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
      }}>
        <span style={{ fontSize: '2.5rem' }}>🏭</span>
        <div>
          <div style={{ fontWeight: 800, color: '#166534', fontSize: '1rem' }}>Actual Ice Minerals — Pickup Point</div>
          <div style={{ fontSize: '0.82rem', color: '#15803D' }}>{order.pickupLocation || 'Kwesimintsim Highways (Opp. Risen Christ Church), Takoradi'}</div>
          <div style={{ fontSize: '0.75rem', color: '#166534', marginTop: '0.2rem' }}>📞 0244 927 765 • Mon–Sat 6 AM–7 PM | Sun 8 AM–4 PM</div>
        </div>
      </div>
    </div>
  );
};
