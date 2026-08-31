// src/components/Layout/Footer.tsx
import React from 'react';
import Link from 'next/link';
import { COMPANY_INFO, REFERRAL_CODE_DEFAULT } from '@/lib/constants';

export const Footer = () => {
  return (
    <footer style={{
      background: 'linear-gradient(180deg, #0A3D62 0%, #062338 100%)',
      color: '#FFFFFF',
      paddingTop: '3.5rem',
      paddingBottom: '2.5rem',
      marginTop: '4rem',
      borderTop: '3px solid #D4AF37',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '2.5rem',
          marginBottom: '3rem',
        }}>
          {/* Col 1: Brand info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{
                position: 'relative',
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: '#FFFFFF',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}>
                <img
                  src="/brand/actual-ice-logo.png"
                  alt="Actual Ice Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800 }}>
                {COMPANY_INFO.name}
              </span>
            </div>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Pioneering high-purity water processing, sachet packaging, and eco-friendly dispenser bottle refills for households and commercial enterprises across Takoradi.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <a 
                href={`https://wa.me/233244927765?text=Hello%20Actual%20Man%20Water,%20I%20would%20like%20to%20place%20an%20order.`} 
                target="_blank"
                rel="noreferrer"
                className="btn-gold btn-sm"
                style={{ borderRadius: '8px', padding: '0.5rem 1rem', textDecoration: 'none' }}
              >
                💬 WhatsApp Order
              </a>
              <a 
                href={`tel:${COMPANY_INFO.altPhone}`} 
                className="btn btn-secondary btn-sm"
                style={{ borderRadius: '8px', padding: '0.5rem 1rem', textDecoration: 'none' }}
              >
                📞 Call Depot
              </a>
            </div>
          </div>

          {/* Col 2: Products & Pricing */}
          <div>
            <h4 style={{ color: '#D4AF37', fontSize: '1.05rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Direct Pricing
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: '#CBD5E1' }}>
              <li>
                <strong>Sachet Water:</strong> <strong>GH₵ 6.00 per bag (30 sachets)</strong>
              </li>
              <li>
                <strong>Dispenser Refill:</strong> <strong>GH₵ 5.00 per 5-Gallon bottle</strong>
              </li>
              <li>
                <strong>Fulfillment:</strong> Store Pickup (Kwesimintsim Highways)
              </li>
              <li>
                <strong>Payment:</strong> MoMo, Cards, Bank Transfer & Counter Cash
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Navigation */}
          <div>
            <h4 style={{ color: '#D4AF37', fontSize: '1.05rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick Navigation
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <li><Link href="/dashboard" style={{ color: '#E2E8F0' }}>💧 Product Catalog & Order</Link></li>
              <li><Link href="/tracking" style={{ color: '#E2E8F0' }}>📍 Track My Order</Link></li>
              <li><Link href="/cart" style={{ color: '#E2E8F0' }}>🛒 Shopping Cart & Checkout</Link></li>
              <li><Link href="/referrals" style={{ color: '#E2E8F0' }}>🎁 Refer Friends & Earn</Link></li>
              <li><Link href="/onboarding" style={{ color: '#E2E8F0' }}>✨ How It Works</Link></li>
            </ul>
          </div>

          {/* Col 4: Location & Plant Hours */}
          <div>
            <h4 style={{ color: '#D4AF37', fontSize: '1.05rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Plant & Depot Location
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#CBD5E1', marginBottom: '0.75rem' }}>
              🏭 {COMPANY_INFO.location}
            </p>
            <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginBottom: '0.5rem' }}>
              ⏰ {COMPANY_INFO.workingHours}
            </p>
            <p style={{ fontSize: '0.85rem', color: '#94A3B8' }}>
              ✉️ {COMPANY_INFO.email}
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: '#94A3B8'
        }}>
          <div>
            © {new Date().getFullYear()} {COMPANY_INFO.name} ({COMPANY_INFO.brandName}). All rights reserved. FDA Certified.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Takoradi Delivery Guarantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
