'use client';

// app/referrals/page.tsx
import React, { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { REFERRAL_CODE_DEFAULT, COMPANY_INFO } from '@/lib/constants';

export default function ReferralsPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const code = user?.referralCode || REFERRAL_CODE_DEFAULT;
  const referralEarnings = user?.referralEarnings || 36.00;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = `Get 10% OFF pure mineral sachet water bags and dispenser refills from Actual Ice Mineral Company in Takoradi! Use my code: ${code} at checkout.`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>
          Referral Club & Rewards
        </span>
        <h1 style={{ fontSize: '2.4rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
          Give 10% Off, Earn Free Water
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '540px', margin: '0 auto' }}>
          Share pure mineral hydration with friends, neighbors, schools, and offices in Takoradi.
        </p>
      </div>

      {/* Main Promo Box */}
      <div className="glass-panel-dark" style={{ padding: '2.5rem 2rem', textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontSize: '0.9rem', color: '#D4AF37', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.5rem' }}>
          Your Exclusive Promo Code
        </div>
        <div style={{
          fontFamily: 'monospace',
          fontSize: '2.5rem',
          fontWeight: 900,
          letterSpacing: '0.1em',
          color: '#FFFFFF',
          margin: '0.5rem 0 1.5rem',
          background: 'rgba(0,0,0,0.3)',
          padding: '0.75rem',
          borderRadius: '12px',
          display: 'inline-block',
          border: '1px dashed #D4AF37',
        }}>
          {code}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button onClick={handleCopy} className="btn btn-gold btn-lg">
            {copied ? '✓ Code Copied!' : '📋 Copy Promo Code'}
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-lg"
            style={{ background: '#25D366', color: '#FFFFFF', borderColor: '#25D366', fontWeight: 700 }}
          >
            💬 Share on WhatsApp
          </a>
        </div>
      </div>

      {/* Earnings & Stats Breakdown */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem',
      }}>
        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>👥</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>12 Friends</div>
          <div style={{ fontSize: '0.82rem', color: '#64748B' }}>Joined with your code</div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>💰</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent)' }}>GH₵ {referralEarnings.toFixed(2)}</div>
          <div style={{ fontSize: '0.82rem', color: '#64748B' }}>Total Credits Earned</div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>💧</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10B981' }}>20 Bags</div>
          <div style={{ fontSize: '0.82rem', color: '#64748B' }}>Free Water Unlocked</div>
        </div>
      </div>
    </div>
  );
}
