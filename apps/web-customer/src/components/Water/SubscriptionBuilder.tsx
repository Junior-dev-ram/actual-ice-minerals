'use client';

// src/components/Water/SubscriptionBuilder.tsx
import React, { useState } from 'react';
import { useCart } from '@/store/CartContext';
import { PRODUCTS } from '@/lib/constants';
import { useRouter } from 'next/navigation';

export const SubscriptionBuilder = () => {
  const { addItem } = useCart();
  const router = useRouter();

  const [frequency, setFrequency] = useState<'weekly' | 'biweekly' | 'monthly'>('weekly');
  const [sachetBags, setSachetBags] = useState(6);
  const [dispenserRefills, setDispenserRefills] = useState(2);
  const [preferredDay, setPreferredDay] = useState('Monday & Thursday');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const baseSachetTotal = sachetBags * PRODUCTS[0].price;
  const baseRefillTotal = dispenserRefills * PRODUCTS[1].price;
  const rawSubtotal = baseSachetTotal + baseRefillTotal;
  const discount15Percent = rawSubtotal * 0.15;
  const discountedTotal = (rawSubtotal - discount15Percent).toFixed(2);

  const handleSubscribeNow = () => {
    setIsSubscribing(true);
    addItem(PRODUCTS[0], sachetBags, `Recurring ${frequency.toUpperCase()} Plan (${preferredDay})`);
    if (dispenserRefills > 0) {
      addItem(PRODUCTS[1], dispenserRefills, `Recurring ${frequency.toUpperCase()} Plan (${preferredDay})`);
    }
    setTimeout(() => {
      setIsSubscribing(false);
      router.push('/checkout');
    }, 400);
  };

  return (
    <section style={{ padding: '5rem 0', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
          borderRadius: '24px',
          padding: '3rem 2.5rem',
          color: '#FFFFFF',
          boxShadow: '0 20px 40px rgba(10, 61, 98, 0.25)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Ambient Glow */}
          <div style={{
            position: 'absolute',
            top: '-20%',
            right: '-10%',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, rgba(10, 61, 98, 0) 70%)',
            pointerEvents: 'none',
          }} />

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
            position: 'relative',
            zIndex: 10,
          }}>
            {/* Left Column: Value Prop */}
            <div>
              <span className="badge badge-gold" style={{ marginBottom: '0.75rem', background: '#D4AF37', color: '#0A3D62' }}>
                ⚡ Auto-Hydrate Subscription
              </span>
              <h2 style={{ fontSize: '2.4rem', color: '#FFFFFF', marginBottom: '0.85rem', lineHeight: 1.2 }}>
                Never Run Out of Mineral Water Again
              </h2>
              <p style={{ color: '#E2E8F0', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                Set up recurring scheduled tricycle deliveries for your household, school, or business in Takoradi. Save an instant <strong>15% off every delivery</strong> with priority morning dispatch slots.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ color: '#F3E5AB', fontWeight: 800 }}>✓</span>
                  <span style={{ fontSize: '0.92rem' }}>Guaranteed reserved tricycle delivery timeslots</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ color: '#F3E5AB', fontWeight: 800 }}>✓</span>
                  <span style={{ fontSize: '0.92rem' }}>Automatic 15% VIP discount applied per cycle</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ color: '#F3E5AB', fontWeight: 800 }}>✓</span>
                  <span style={{ fontSize: '0.92rem' }}>Pause, modify, or cancel anytime with zero penalty</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Schedule Configurator */}
            <div style={{
              background: '#FFFFFF',
              color: '#0F172A',
              padding: '2rem',
              borderRadius: '20px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
            }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '1.25rem' }}>
                Configure Your Hydration Plan
              </h3>

              {/* Frequency Selector */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>
                  Delivery Frequency:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                  {(['weekly', 'biweekly', 'monthly'] as const).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFrequency(freq)}
                      style={{
                        background: frequency === freq ? 'var(--primary)' : '#F1F5F9',
                        color: frequency === freq ? '#FFFFFF' : '#475569',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.5rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                      }}
                    >
                      {freq === 'weekly' ? 'Weekly' : freq === 'biweekly' ? 'Every 2 Wks' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sachet Bag Count */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  <span>Sachet Bags (30s):</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 800 }}>{sachetBags} Bags ({sachetBags * 30} sachets)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={sachetBags}
                  onChange={(e) => setSachetBags(parseInt(e.target.value, 10))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
              </div>

              {/* Dispenser Refill Count */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  <span>5-Gallon Dispenser Refills:</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 800 }}>{dispenserRefills} Refills ({(dispenserRefills * 18.9).toFixed(1)}L)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={dispenserRefills}
                  onChange={(e) => setDispenserRefills(parseInt(e.target.value, 10))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
              </div>

              {/* Schedule Days */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Preferred Delivery Day(s):
                </label>
                <select
                  value={preferredDay}
                  onChange={(e) => setPreferredDay(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.85rem', padding: '0.5rem 0.8rem' }}
                >
                  <option value="Monday & Thursday">Mondays & Thursdays (Morning)</option>
                  <option value="Tuesday & Friday">Tuesdays & Fridays (Morning)</option>
                  <option value="Wednesday & Saturday">Wednesdays & Saturdays (Morning)</option>
                  <option value="Every Saturday">Every Saturday (Weekend Supply)</option>
                </select>
              </div>

              {/* Pricing & Subscribe Button */}
              <div style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Discounted Plan Rate</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>
                    GH₵ {discountedTotal} <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700 }}>(-15%)</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B', textAlign: 'right' }}>
                  Standard: <span style={{ textDecoration: 'line-through' }}>GH₵ {rawSubtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubscribeNow}
                disabled={isSubscribing}
                className="btn btn-gold btn-lg"
                style={{ width: '100%', fontWeight: 800 }}
              >
                {isSubscribing ? 'Setting up Plan...' : '⚡ Activate Auto-Hydrate Plan'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
