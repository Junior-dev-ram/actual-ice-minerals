'use client';

// src/components/DriverInfoCard.tsx
// Repurposed from "Courier Info" to "Store Contact Card" for the pickup-only model.
import React from 'react';
import { Order } from '@/types';

interface DriverInfoCardProps {
  order: Order;
}

export const DriverInfoCard: React.FC<DriverInfoCardProps> = ({ order }) => {
  const statusMessage = (() => {
    switch (order.status) {
      case 'paid':       return '💳 Payment confirmed — depot notified.';
      case 'preparing':  return '💧 Water bags & bottles being packed at the depot.';
      case 'ready_for_pickup': return '✅ Your order is ready! Come collect at the counter.';
      case 'completed':  return '🎉 Order successfully collected. Thank you!';
      case 'cancelled':  return '❌ Order was cancelled.';
      default:           return '⏳ Order received — awaiting payment confirmation.';
    }
  })();

  return (
    <div className="glass-card" style={{ padding: '1.5rem', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: '1.4rem',
            border: '2px solid #D4AF37',
          }}>
            🏭
          </div>
          <div>
            <h4 style={{ fontSize: '1.05rem', color: 'var(--primary)', margin: 0 }}>
              Actual Ice Minerals — Depot
            </h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Kwesimintsim Highways, Takoradi
            </span>
          </div>
        </div>

        <span className="badge badge-success">
          ● Store Pickup
        </span>
      </div>

      <div style={{
        background: '#F8FAFC',
        borderRadius: '12px',
        padding: '0.85rem 1rem',
        marginBottom: '1.25rem',
        border: '1px solid #E2E8F0',
        fontSize: '0.85rem',
        color: '#334155'
      }}>
        <div style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '0.2rem' }}>
          📍 Current Status:
        </div>
        <div>{statusMessage}</div>
      </div>

      {/* Call & WhatsApp buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <a
          href="tel:0244927765"
          className="btn btn-secondary btn-sm"
          style={{ textDecoration: 'none', fontWeight: 700 }}
        >
          📞 Call Store
        </a>
        <a
          href={`https://wa.me/233244927765?text=Hello%20Actual%20Ice%20Minerals!%20Regarding%20my%20order%20%23${order.id}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-gold btn-sm"
          style={{ textDecoration: 'none', fontWeight: 700 }}
        >
          💬 WhatsApp
        </a>
      </div>
    </div>
  );
};
