'use client';

// src/components/Water/CommercialSupply.tsx
import React, { useState } from 'react';
import { COMPANY_INFO } from '@/lib/constants';

export const CommercialSupply = () => {
  const [businessName, setBusinessName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [waterType, setWaterType] = useState('both');
  const [estimatedQuantity, setEstimatedQuantity] = useState('50');
  const [submitted, setSubmitted] = useState(false);

  const handleBulkInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const whatsappMessage = `Hello Actual Man Water! We would like a wholesale bulk quotation for: ${businessName} (${estimatedQuantity} bags/refills). Phone: ${contactPhone}`;
  const whatsappUrl = `https://wa.me/233244927765?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <section style={{ padding: '5rem 0', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3rem',
          alignItems: 'center',
        }}>
          {/* Left Column: Commercial Features */}
          <div>
            <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>
              🏢 Commercial & Wholesale Solutions
            </span>
            <h2 style={{ fontSize: '2.4rem', color: 'var(--primary)', marginBottom: '1rem', lineHeight: 1.2 }}>
              Powering Takoradi Offices, Schools & Major Events
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Whether you need 50 bags for a funeral or wedding, 20 dispenser bottles for an offshore oil firm, or regular scheduled deliveries for your school, we provide customized bulk pricing with priority tricycle/van dispatch.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', color: 'var(--success)', fontWeight: 800 }}>✓</span>
                <div>
                  <h4 style={{ color: 'var(--primary)', fontSize: '1rem', margin: 0 }}>Wholesale Tier Discounts</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0 }}>Save up to 12% on orders of 20+ bags or 10+ dispenser refills.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', color: 'var(--success)', fontWeight: 800 }}>✓</span>
                <div>
                  <h4 style={{ color: 'var(--primary)', fontSize: '1rem', margin: 0 }}>Dedicated Commercial Route Driver</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0 }}>Direct phone dispatch line with designated delivery slots every morning.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', color: 'var(--success)', fontWeight: 800 }}>✓</span>
                <div>
                  <h4 style={{ color: 'var(--primary)', fontSize: '1rem', margin: 0 }}>Flexible Invoicing & Pay-on-Delivery</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0 }}>Weekly corporate invoicing or Mobile Money on delivery.</p>
                </div>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold btn-lg"
              style={{ fontWeight: 800, textDecoration: 'none' }}
            >
              💬 WhatsApp Corporate Sales Desk
            </a>
          </div>

          {/* Right Column: Instant Bulk Request Form */}
          <div className="glass-card" style={{ padding: '2.5rem 2rem', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
              Request a Bulk Supply Quotation
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
              Get our lowest wholesale rate for your Takoradi location within minutes.
            </p>

            {submitted ? (
              <div style={{ background: '#ECFDF5', padding: '1.5rem', borderRadius: '12px', textAlign: 'center', border: '1px solid #A7F3D0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✓</div>
                <h4 style={{ color: '#065F46', marginBottom: '0.3rem' }}>Request Received!</h4>
                <p style={{ color: '#047857', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  Our depot manager will call <strong>{contactPhone}</strong> shortly.
                </p>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-gold btn-sm">
                  Chat Immediately on WhatsApp →
                </a>
              </div>
            ) : (
              <form onSubmit={handleBulkInquiry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Business, School or Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Takoradi Technical School or Funeral Event"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                      Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="input-field"
                      placeholder="024 492 7765"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                      Product Needed
                    </label>
                    <select
                      value={waterType}
                      onChange={(e) => setWaterType(e.target.value)}
                      className="input-field"
                    >
                      <option value="sachet">Sachet Bags (30s)</option>
                      <option value="dispenser">Dispenser 5G Refills</option>
                      <option value="both">Both Sachet & Refills</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Estimated Quantity per Order
                  </label>
                  <select
                    value={estimatedQuantity}
                    onChange={(e) => setEstimatedQuantity(e.target.value)}
                    className="input-field"
                  >
                    <option value="20-50">20 - 50 Bags / Refills</option>
                    <option value="50-100">50 - 100 Bags / Refills</option>
                    <option value="100-500">100 - 500+ Wholesale Pallets</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', fontWeight: 800, marginTop: '0.5rem' }}>
                  ⚡ Submit Bulk Quotation Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
