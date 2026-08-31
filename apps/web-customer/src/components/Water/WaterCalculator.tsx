'use client';

// src/components/Water/WaterCalculator.tsx
import React, { useState } from 'react';
import { PRODUCTS } from '@/lib/constants';
import { useCart } from '@/store/CartContext';
import { useRouter } from 'next/navigation';

export const WaterCalculator = () => {
  const { addItem } = useCart();
  const router = useRouter();

  const [usageType, setUsageType] = useState<'home' | 'office'>('home');
  const [peopleCount, setPeopleCount] = useState<number>(4);

  // Recommended calculation: ~2 Liters per person per day
  // Sachet bag has 30 sachets * 0.5L = 15 Liters
  // Dispenser bottle refill has ~18.9 Liters
  const totalLitersPerWeek = Math.round(peopleCount * (usageType === 'home' ? 2.0 : 1.2) * 7);
  const recommendedSachetBags = Math.max(1, Math.ceil((totalLitersPerWeek * 0.6) / 15));
  const recommendedRefills = Math.max(1, Math.ceil((totalLitersPerWeek * 0.4) / 18.9));

  const sachetCost = recommendedSachetBags * PRODUCTS[0].price;
  const refillCost = recommendedRefills * PRODUCTS[1].price;
  const totalWeeklyCost = (sachetCost + refillCost).toFixed(2);

  const [added, setAdded] = useState(false);

  const handleAddBundle = () => {
    addItem(PRODUCTS[0], recommendedSachetBags, `Weekly Household Plan (${recommendedSachetBags} Bags)`);
    addItem(PRODUCTS[1], recommendedRefills, `Weekly Household Plan (${recommendedRefills} Refills)`);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleFastOrder = () => {
    addItem(PRODUCTS[0], recommendedSachetBags);
    addItem(PRODUCTS[1], recommendedRefills);
    router.push('/checkout');
  };

  return (
    <div className="glass-card" style={{ padding: '2.5rem 2rem', border: '1px solid rgba(212, 175, 55, 0.4)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>
            ⚡ Smart Hydration Calculator
          </span>
          <h3 style={{ fontSize: '1.6rem', color: 'var(--primary)', margin: 0 }}>
            How Much Water Does Your Space Need?
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Estimate weekly mineral water needs for your household, school, or business in Takoradi
          </p>
        </div>

        {/* Home vs Office Toggle */}
        <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '4px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <button
            type="button"
            onClick={() => setUsageType('home')}
            style={{
              background: usageType === 'home' ? 'var(--primary)' : 'transparent',
              color: usageType === 'home' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '0.45rem 1rem',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            🏠 Household
          </button>
          <button
            type="button"
            onClick={() => setUsageType('office')}
            style={{
              background: usageType === 'office' ? 'var(--primary)' : 'transparent',
              color: usageType === 'office' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '0.45rem 1rem',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            🏢 Office / Commercial
          </button>
        </div>
      </div>

      {/* Slider Selector */}
      <div style={{ background: '#F8FAFC', padding: '1.5rem', borderRadius: '16px', border: '1px solid #E2E8F0', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
            {usageType === 'home' ? 'Number of Family Members / Residents:' : 'Number of Employees / Daily Guests:'}
          </span>
          <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)', background: '#0A3D62', padding: '2px 14px', borderRadius: '8px' }}>
            {peopleCount} {peopleCount === 1 ? 'Person' : 'People'}
          </span>
        </div>

        <input
          type="range"
          min={1}
          max={30}
          value={peopleCount}
          onChange={(e) => setPeopleCount(parseInt(e.target.value, 10))}
          style={{
            width: '100%',
            accentColor: 'var(--accent)',
            height: '8px',
            cursor: 'pointer',
            marginBottom: '0.5rem',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94A3B8' }}>
          <span>1 Person</span>
          <span>10 People</span>
          <span>20 People</span>
          <span>30+ People</span>
        </div>
      </div>

      {/* Recommended Output Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '1.75rem',
      }}>
        {/* Sachet recommendation */}
        <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(10, 61, 98, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
            💧
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Recommended Sachets</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
              {recommendedSachetBags} Bags / week
            </div>
            <div style={{ fontSize: '0.75rem', color: '#10B981' }}>{recommendedSachetBags * 30} sealed sachets</div>
          </div>
        </div>

        {/* Refill recommendation */}
        <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(212, 175, 55, 0.15)', color: '#0A3D62', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
            🔄
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Recommended Refills</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
              {recommendedRefills} Refills / week
            </div>
            <div style={{ fontSize: '0.75rem', color: '#10B981' }}>{(recommendedRefills * 18.9).toFixed(1)}L cooler capacity</div>
          </div>
        </div>

        {/* Weekly cost */}
        <div style={{ background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)', padding: '1.25rem', borderRadius: '12px', color: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#F3E5AB', textTransform: 'uppercase', fontWeight: 700 }}>Estimated Weekly Total</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FFFFFF' }}>
            GH₵ {totalWeeklyCost}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#CBD5E1' }}>Includes free local delivery tier</div>
        </div>
      </div>

      {/* Add Bundle Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <button
          type="button"
          onClick={handleAddBundle}
          className="btn btn-secondary btn-lg"
          style={{ fontWeight: 700 }}
        >
          {added ? '✓ Added Hydration Plan!' : '🛒 Add Plan to Cart'}
        </button>

        <button
          type="button"
          onClick={handleFastOrder}
          className="btn btn-gold btn-lg"
          style={{ fontWeight: 800 }}
        >
          ⚡ Instant Delivery Order
        </button>
      </div>
    </div>
  );
};
