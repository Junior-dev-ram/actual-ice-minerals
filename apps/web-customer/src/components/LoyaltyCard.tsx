'use client';

// src/components/LoyaltyCard.tsx
import React, { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { REFERRAL_CODE_DEFAULT } from '@/lib/constants';

export const LoyaltyCard = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const points = user?.loyaltyPoints || 0;
  const cashEquivalent = (points * 0.10).toFixed(2); // 10 points = 1 GHS
  const referralCode = user?.referralCode || REFERRAL_CODE_DEFAULT;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel-dark" style={{
      padding: '1.75rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background Graphic */}
      <div style={{
        position: 'absolute',
        top: '-20px',
        right: '-20px',
        width: '120px',
        height: '120px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(212, 175, 55, 0.25) 0%, rgba(212, 175, 55, 0) 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div>
          <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
            👑 Mineral Club Rewards
          </span>
          <h3 style={{ fontSize: '1.2rem', color: '#FFFFFF', margin: 0 }}>
            {user ? `${user.name}'s Rewards` : 'Customer Rewards'}
          </h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent)' }}>
            {points} <span style={{ fontSize: '0.9rem', color: '#CBD5E1', fontWeight: 600 }}>pts</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
            ≈ GH₵ {cashEquivalent} redeemable
          </div>
        </div>
      </div>

      {/* Progress towards next free bag */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#CBD5E1', marginBottom: '0.35rem' }}>
          <span>Next reward: 1 Free Sachet Bag (180 pts)</span>
          <span>{Math.min(100, Math.round((points / 180) * 100))}%</span>
        </div>
        <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.15)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{
            width: `${Math.min(100, (points / 180) * 100)}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #D4AF37 0%, #F3E5AB 100%)',
            borderRadius: '999px',
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Referral Code Box */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.25)',
        borderRadius: '12px',
        padding: '0.85rem 1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        border: '1px dashed rgba(212, 175, 55, 0.4)',
      }}>
        <div>
          <div style={{ fontSize: '0.72rem', color: '#D4AF37', textTransform: 'uppercase', fontWeight: 700 }}>
            Share & Give 10% Off
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.05em' }}>
            {referralCode}
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="btn-gold btn-sm"
          style={{ borderRadius: '8px', fontSize: '0.8rem' }}
        >
          {copied ? '✓ Copied!' : '📋 Copy Code'}
        </button>
      </div>
    </div>
  );
};
