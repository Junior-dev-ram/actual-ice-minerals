'use client';

// app/checkout/page.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/store/CartContext';
import { useAuth } from '@/store/AuthContext';
import { useOrder } from '@/store/OrderContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    discount,
    totalAmount,
    specialInstructions,
    setSpecialInstructions,
    preferredTime,
    setPreferredTime,
  } = useCart();
  const { initiatePaystackOrder } = useOrder();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');

  // Payment Channels: Mobile Money, Bank Transfer, Card, or Pay at Counter
  const [paymentChannel, setPaymentChannel] = useState<'momo' | 'bank' | 'card' | 'pod_cash'>('momo');
  const [momoNumber, setMomoNumber] = useState(user?.phone || '0244927765');
  const [momoNetwork, setMomoNetwork] = useState<'MTN' | 'Telecel' | 'AirtelTigo'>('MTN');
  
  // Asynchronous state & Real-time Waiting Modal
  const [isProcessing, setIsProcessing] = useState(false);
  const [waitingPayment, setWaitingPayment] = useState<{
    orderId: string;
    reference: string;
    authorizationUrl?: string;
    channel: string;
  } | null>(null);
  const [paymentStatusText, setPaymentStatusText] = useState('Waiting for mobile money prompt approval on your phone...');
  const [errorMessage, setErrorMessage] = useState('');

  // 1. POLLING EFFECT: Check payment status in real-time while waiting for customer's phone approval
  useEffect(() => {
    if (!waitingPayment?.orderId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/payments/status?orderId=${waitingPayment.orderId}&reference=${waitingPayment.reference}`);
        const data = await res.json();
        
        if (data.success && data.order) {
          if (data.order.paymentStatus === 'paid' || data.order.status === 'confirmed') {
            clearInterval(interval);
            setPaymentStatusText('✓ Payment Confirmed! Redirecting to confirmation...');
            setTimeout(() => {
              router.push(`/order-confirmation?orderId=${waitingPayment.orderId}`);
            }, 1000);
          } else if (data.order.paymentStatus === 'failed') {
            clearInterval(interval);
            setErrorMessage('Payment was declined or timed out. Please try again.');
            setWaitingPayment(null);
            setIsProcessing(false);
          }
        }
      } catch (err) {
        console.warn('Polling status error:', err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [waitingPayment, router]);

  if (items.length === 0 && !waitingPayment) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
          <h2 style={{ color: 'var(--primary)', marginBottom: '0.75rem' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.92rem' }}>
            Add sachet bags or dispenser refills to start your order.
          </p>
          <Link href="/dashboard" className="btn btn-primary">Browse Water Products</Link>
        </div>
      </div>
    );
  }

  // GUEST AUTH GATING BARRIER
  if (!user) {
    return (
      <div className="container" style={{ padding: '3.5rem 1.25rem 5rem', maxWidth: '560px' }}>
        <div className="glass-card" style={{ padding: '3rem 2.25rem', textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #0A3D62 0%, #D4AF37 100%)',
            color: '#FFFFFF',
            fontSize: '1.8rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            boxShadow: '0 8px 24px rgba(10, 61, 98, 0.25)',
          }}>
            🔒
          </div>

          <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>
            Account Required to Order
          </span>

          <h2 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
            Please Sign In to Complete Your Order
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            Your selected items (<strong style={{ color: 'var(--primary)' }}>{items.reduce((sum, i) => sum + i.quantity, 0)} items • GH₵ {totalAmount.toFixed(2)}</strong>) are safely preserved in your cart. Sign in or create an account to complete your pickup order & earn rewards.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <Link
              href="/auth/signin?redirect=/checkout"
              className="btn btn-primary btn-lg"
              style={{ fontWeight: 800, textDecoration: 'none' }}
            >
              Sign In to Place Order →
            </Link>

            <Link
              href="/auth/signup?redirect=/checkout"
              className="btn btn-gold btn-lg"
              style={{ fontWeight: 800, textDecoration: 'none' }}
            >
              🎁 Create Account (+50 Pts Bonus)
            </Link>
          </div>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #E2E8F0', paddingTop: '1rem' }}>
            <Link href="/cart" style={{ fontSize: '0.85rem', color: '#64748B' }}>
              ← Return to Cart View
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. INITIATE ORDER & PAYSTACK TRANSACTION
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName || !customerPhone) {
      setErrorMessage('Please fill in your contact name and phone number.');
      return;
    }

    if (paymentChannel === 'momo' && (!momoNumber || momoNumber.length < 9)) {
      setErrorMessage('Please enter a valid Mobile Money number.');
      return;
    }

    setIsProcessing(true);

    try {
      const res = await initiatePaystackOrder({
        paymentChannel,
        momoNetwork: paymentChannel === 'momo' ? momoNetwork : undefined,
        momoNumber: paymentChannel === 'momo' ? momoNumber : undefined,
        notes: specialInstructions,
        customerName,
        customerPhone,
        customerEmail: customerEmail || user.email,
      });

      if (!res.success || !res.order) {
        setErrorMessage(res.error || 'Failed to initialize payment. Please try again.');
        setIsProcessing(false);
        return;
      }

      // If Pay on Delivery, redirect immediately
      if (res.isPod) {
        router.push(`/order-confirmation?orderId=${res.order.id}`);
        return;
      }

      // Check if Paystack Pop is available in browser window
      const hasPaystackPop = typeof window !== 'undefined' && (window as any).PaystackPop;
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_actualice_replace_with_your_paystack_public_key';
      const isTestKey = publicKey.includes('replace_with_your');

      if (hasPaystackPop && !isTestKey) {
        try {
          const handler = (window as any).PaystackPop.setup({
            key: publicKey,
            email: customerEmail || user.email || 'orders@actualice.com',
            amount: Math.round(totalAmount * 100),
            currency: 'GHS',
            ref: res.paymentReference,
            callback: function(response: any) {
              setWaitingPayment({
                orderId: res.order.id,
                reference: res.paymentReference || '',
                authorizationUrl: res.authorizationUrl,
                channel: paymentChannel,
              });
              setPaymentStatusText('✓ Payment received! Confirming with depot...');
            },
            onClose: function() {
              setIsProcessing(false);
            },
          });
          handler.openIframe();
          return;
        } catch (popupErr) {
          console.warn('Paystack popup fallback:', popupErr);
        }
      }

      // If redirect URL is provided and valid Paystack URL
      if (res.authorizationUrl && res.authorizationUrl.startsWith('http') && !res.authorizationUrl.includes('localhost')) {
        window.location.href = res.authorizationUrl;
        return;
      }

      // Otherwise show Waiting for Prompt Modal with instant demo test approval button
      setWaitingPayment({
        orderId: res.order.id,
        reference: res.paymentReference || '',
        authorizationUrl: res.authorizationUrl,
        channel: paymentChannel,
      });

    } catch (err: any) {
      setErrorMessage(err.message || 'Payment initialization error');
      setIsProcessing(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span className="badge badge-gold">Paystack Secured Checkout</span>
          <span style={{ background: '#ECFDF5', color: '#047857', border: '1px solid #6EE7B7', padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700 }}>
            ● Verified Account ({user.email || user.phone})
          </span>
        </div>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
          Confirm &amp; Place Order
        </h1>
      </div>

      {errorMessage && (
        <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #FCA5A5' }}>
          ⚠️ {errorMessage}
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2.5rem',
          alignItems: 'flex-start',
        }}>
          {/* Left Column: Contact & Payment Forms */}
          <div>
            {/* 1. Customer Information */}
            <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>👤</span> 1. Customer Contact Details
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Kwame Mensah"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                    Phone Number (for SMS notifications) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="input-field"
                    placeholder="024 492 7765"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  Email Address (for Paystack Digital Receipt)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="input-field"
                  placeholder="kwame.mensah@gmail.com"
                />
              </div>
            </div>

            {/* 2. Store Pickup Location Confirmation */}
            <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem', background: '#F0FDF4', border: '1.5px solid #86EFAC' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: '#166534', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>📍</span> 2. Store Pickup Location
                </h3>
                <span style={{ background: '#10B981', color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '6px' }}>
                  READY IN ~15–20 MINS
                </span>
              </div>

              <p style={{ fontSize: '0.92rem', color: '#14532D', lineHeight: 1.5, marginBottom: '1rem' }}>
                <strong>Actual Ice Mineral Company Central Plant</strong><br />
                Kwesimintsim Highways (Opposite Risen Christ Church), Takoradi<br />
                📞 Hotline: <a href="tel:0244927765" style={{ color: '#166534', fontWeight: 700 }}>024 492 7765</a> • 🕒 Open Mon–Sat: 6:00 AM – 7:00 PM
              </p>

              <div style={{ background: '#FFFFFF', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #BBF7D0', fontSize: '0.82rem', color: '#15803D' }}>
                ℹ️ <strong>Note:</strong> We will send a confirmation SMS/Email to <strong>{customerPhone}</strong> once staff has packed your order. Please show your Order ID at the pickup counter.
              </div>
            </div>

            {/* 3. Paystack Channels Selection */}
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>💳</span> 3. Select Payment Method
                </h3>
                <span style={{ fontSize: '0.72rem', color: '#047857', background: '#ECFDF5', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 700, border: '1px solid #A7F3D0' }}>
                  🔒 Paystack Encrypted
                </span>
              </div>

              {/* 4 Payment Channel Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', marginBottom: '1.5rem' }}>
                
                {/* 1. Mobile Money */}
                <div
                  onClick={() => setPaymentChannel('momo')}
                  style={{
                    border: paymentChannel === 'momo' ? '2px solid var(--primary)' : '1px solid #CBD5E1',
                    background: paymentChannel === 'momo' ? 'rgba(10, 61, 98, 0.07)' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>📱 Mobile Money</span>
                    <input type="radio" checked={paymentChannel === 'momo'} readOnly />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    MTN MoMo, Telecel Cash, AirtelTigo
                  </div>
                </div>

                {/* 2. Bank Transfer */}
                <div
                  onClick={() => setPaymentChannel('bank')}
                  style={{
                    border: paymentChannel === 'bank' ? '2px solid var(--primary)' : '1px solid #CBD5E1',
                    background: paymentChannel === 'bank' ? 'rgba(10, 61, 98, 0.07)' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>🏦 Bank Transfer</span>
                    <input type="radio" checked={paymentChannel === 'bank'} readOnly />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    Pay with temporary bank account
                  </div>
                </div>

                {/* 3. Cards (Visa / Mastercard) */}
                <div
                  onClick={() => setPaymentChannel('card')}
                  style={{
                    border: paymentChannel === 'card' ? '2px solid var(--primary)' : '1px solid #CBD5E1',
                    background: paymentChannel === 'card' ? 'rgba(10, 61, 98, 0.07)' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>💳 Visa / Mastercard</span>
                    <input type="radio" checked={paymentChannel === 'card'} readOnly />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    Local &amp; International debit/credit cards
                  </div>
                </div>

                {/* 4. Pay at Counter */}
                <div
                  onClick={() => setPaymentChannel('pod_cash')}
                  style={{
                    border: paymentChannel === 'pod_cash' ? '2px solid var(--primary)' : '1px solid #CBD5E1',
                    background: paymentChannel === 'pod_cash' ? 'rgba(10, 61, 98, 0.07)' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>💵 Pay at Counter</span>
                    <input type="radio" checked={paymentChannel === 'pod_cash'} readOnly />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    Pay cash when you collect at the store
                  </div>
                </div>

              </div>

              {/* Mobile Money Details Panel */}
              {paymentChannel === 'momo' && (
                <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                        Mobile Money Network
                      </label>
                      <select
                        value={momoNetwork}
                        onChange={(e) => setMomoNetwork(e.target.value as any)}
                        className="input-field"
                      >
                        <option value="MTN">MTN Mobile Money (*170#)</option>
                        <option value="Telecel">Telecel Cash (*110#)</option>
                        <option value="AirtelTigo">AirtelTigo Money (*110#)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                        Wallet / Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={momoNumber}
                        onChange={(e) => setMomoNumber(e.target.value)}
                        className="input-field"
                        placeholder="024 492 7765"
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span>📲</span>
                    <span>After clicking place order, authorize the transaction on your phone with your MoMo PIN.</span>
                  </div>
                </div>
              )}

              {/* Bank Transfer Details Panel */}
              {paymentChannel === 'bank' && (
                <div style={{ background: '#EFF6FF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #BFDBFE', color: '#1E3A8A', fontSize: '0.85rem' }}>
                  <strong>🏦 Pay with Bank Transfer:</strong> A secure temporary Ghana bank account number will be generated for instant fund transfer with automatic verification.
                </div>
              )}

              {/* Card Details Panel */}
              {paymentChannel === 'card' && (
                <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.85rem', color: '#475569' }}>
                  <strong>💳 Card Payment:</strong> Supports Visa, Mastercard, and Verve with 3D Secure OTP verification.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Checkout Summary & Place Order Button */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div className="glass-card" style={{ padding: '1.75rem', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
                Order Breakdown
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', maxHeight: '180px', overflowY: 'auto' }}>
                {items.map(({ product, quantity, subtotal: itemSub }) => (
                  <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ color: '#334155' }}>
                      {quantity}x {product.name.split(' ')[0]}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>GH₵ {itemSub.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Subtotal</span>
                  <span>GH₵ {subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Store Pickup (Kwesimintsim)</span>
                  <span style={{ color: '#10B981', fontWeight: 700 }}>FREE</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '2px dashed #CBD5E1',
                  paddingTop: '0.85rem',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  color: 'var(--primary)'
                }}>
                  <span>Total Amount</span>
                  <span>GH₵ {totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="btn btn-gold btn-lg"
                style={{ width: '100%', marginTop: '1.5rem', fontWeight: 800 }}
              >
                {isProcessing ? '⚡ Initializing Paystack...' : `Confirm & Pay GH₵ ${totalAmount.toFixed(2)}`}
              </button>

              <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#64748B', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <span>🔒 Powered by Paystack (Ghana)</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* 4. Real-time Waiting for Mobile Money / Payment Confirmation Modal */}
      {waitingPayment && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(10px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}>
          <div className="glass-card" style={{
            maxWidth: '460px',
            width: '100%',
            padding: '2.5rem 2rem',
            textAlign: 'center',
            background: '#FFFFFF',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
          }}>
            {/* Pulsing Loading Spinner */}
            <div style={{
              width: '64px',
              height: '64px',
              border: '5px solid #E2E8F0',
              borderTop: '5px solid #0A3D62',
              borderRadius: '50%',
              margin: '0 auto 1.5rem',
              animation: 'spin 1s linear infinite',
            }} />

            <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
              Order #{waitingPayment.orderId}
            </span>

            <h2 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
              Waiting for Mobile Money Approval
            </h2>

            <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {paymentStatusText}
            </p>

            <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.82rem', color: '#64748B', marginBottom: '1.5rem', textAlign: 'left' }}>
              <div>📱 <strong>Step 1:</strong> Check your phone ({momoNumber}) for the network authorization prompt.</div>
              <div style={{ marginTop: '0.3rem' }}>🔑 <strong>Step 2:</strong> Enter your secret MoMo PIN to authorize.</div>
              <div style={{ marginTop: '0.3rem' }}>⚡ <strong>Step 3:</strong> This screen automatically verifies and proceeds once paid!</div>
            </div>

            {/* Test Mode Instant Approval / Simulation Button */}
            <div style={{ marginBottom: '1.25rem' }}>
              <button
                type="button"
                onClick={async () => {
                  setPaymentStatusText('⚡ Simulating Paystack MoMo approval...');
                  try {
                    await fetch('/api/webhooks/paystack', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        event: 'charge.success',
                        data: {
                          reference: waitingPayment.reference,
                          amount: Math.round(totalAmount * 100),
                          currency: 'GHS',
                          channel: paymentChannel === 'momo' ? 'mobile_money' : paymentChannel,
                          status: 'success',
                          metadata: { orderId: waitingPayment.orderId },
                        },
                      }),
                    });
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className="btn btn-gold btn-sm"
                style={{ width: '100%', fontWeight: 800, padding: '0.65rem' }}
              >
                ⚡ Approve Test Payment Prompt Instantly (Dev/Test)
              </button>
            </div>

            {waitingPayment.authorizationUrl && waitingPayment.authorizationUrl.startsWith('http') && (
              <div style={{ marginBottom: '1.25rem' }}>
                <a
                  href={waitingPayment.authorizationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', textDecoration: 'none', display: 'block' }}
                >
                  🔗 Open Paystack Live Checkout Window
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setWaitingPayment(null);
                setIsProcessing(false);
              }}
              style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '0.82rem', cursor: 'pointer' }}
            >
              Cancel / Retry Payment
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
