'use client';

// app/order-confirmation/page.tsx
import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useOrder } from '@/store/OrderContext';
import { COMPANY_INFO } from '@/lib/constants';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { getOrderById, activeOrder } = useOrder();

  const order = (orderId ? getOrderById(orderId) : null) || activeOrder;

  if (!order) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem 2rem' }}>
          <h2 style={{ color: 'var(--primary)', marginBottom: '0.75rem' }}>Order Received</h2>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>Your order is logged and being processed.</p>
          <Link href="/dashboard" className="btn btn-primary">Return to Customer Home</Link>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const pickupAddress = order.pickupLocation || 'Kwesimintsim Highways (Opp. Risen Christ Church), Takoradi';
  
  const whatsappReceiptMsg = encodeURIComponent(
    `Hello Actual Ice Minerals! I just placed Order #${order.id} (${order.trackingNumber}) for GH₵ ${order.totalAmount.toFixed(2)}. Pickup at: ${pickupAddress}. Please confirm.`
  );
  const whatsappUrl = `https://wa.me/233244927765?text=${whatsappReceiptMsg}`;

  const hasDispenserItems = order.items.some((i) => i.product.category === 'dispenser');

  return (
    <div className="container" style={{ padding: '3rem 1.25rem 5rem', maxWidth: '680px' }}>
      <div className="glass-card" style={{ padding: '2.5rem 2rem', textAlign: 'center', marginBottom: '2rem' }}>
        {/* Animated Celebration Icon */}
        <div style={{
          width: '76px',
          height: '76px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          color: '#FFFFFF',
          fontSize: '2.4rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)'
        }}>
          ✓
        </div>

        <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>
          Order Confirmed & Logged to Depot
        </span>

        <h1 style={{ fontSize: '2.1rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
          Thank You, {order.customerName}!
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          Your order <strong>#{order.id}</strong> has been received by our Kwesimintsim depot team and is being prepared for pickup.
        </p>

        {/* Empty Bottle Swap Reminder Alert if order includes dispenser refills */}
        {hasDispenserItems && (
          <div style={{
            background: '#EFF6FF',
            border: '1.5px dashed #3B82F6',
            borderRadius: '12px',
            padding: '1rem',
            marginBottom: '1.5rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}>
            <span style={{ fontSize: '1.8rem' }}>🔄</span>
            <div style={{ fontSize: '0.85rem', color: '#1E40AF' }}>
              <strong>5-Gallon Bottle Swap:</strong> Bring your empty dispenser bottle when you come to collect your order — we’ll swap it for a freshly filled sealed bottle.
            </div>
          </div>
        )}

        {/* Receipt Card */}
        <div style={{
          background: '#F8FAFC',
          borderRadius: '16px',
          padding: '1.5rem',
          textAlign: 'left',
          border: '1px solid #E2E8F0',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Tracking Code</div>
              <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{order.trackingNumber}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Payment Method</div>
              <div style={{ fontWeight: 700, color: '#0F172A' }}>
                {order.paymentMethod === 'online_momo' ? '📱 Mobile Money (Paid)' : '💵 Pay on Delivery'}
              </div>
            </div>
          </div>

          {/* Item details */}
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.5rem' }}>
              Purchased Items
            </div>
            {order.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                <span>{item.quantity}x {item.product.name}</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>GH₵ {item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px dashed #CBD5E1', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>
            <span>Total Paid / Due</span>
            <span>GH₵ {order.totalAmount.toFixed(2)}</span>
          </div>

          <div style={{ borderTop: '1px solid #E2E0F0', paddingTop: '0.75rem', marginTop: '0.75rem', fontSize: '0.82rem', color: '#64748B' }}>
            📍 Pickup Location: <strong>{order.pickupLocation || 'Kwesimintsim Highways, Takoradi'}</strong>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          <Link href={`/tracking?id=${order.id}`} className="btn btn-gold btn-lg" style={{ textDecoration: 'none', fontWeight: 800 }}>
            📍 Check Order Status
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-lg"
            style={{
              background: '#25D366',
              color: '#FFFFFF',
              borderColor: '#25D366',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            💬 Share on WhatsApp
          </a>

          <button onClick={handlePrint} className="btn btn-secondary btn-lg">
            🖨️ Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>Loading confirmation...</div>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
