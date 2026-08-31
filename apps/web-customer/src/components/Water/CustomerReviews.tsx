'use client';

// src/components/Water/CustomerReviews.tsx
import React from 'react';

const REVIEWS = [
  {
    name: 'Mrs. Cynthia Appiah',
    role: 'Household Customer • Kwesimintsim Highway',
    rating: 5,
    comment: 'The fastest water delivery in Takoradi! I ordered 8 sachet water bags and they arrived by tricycle in less than 25 minutes. The water tastes extremely pure and crisp with zero chemical smell.',
    date: '2 days ago',
  },
  {
    name: 'Dr. Joseph Ansah',
    role: 'Clinic Director • Takoradi Market Circle Area',
    rating: 5,
    comment: 'We use Actual Ice dispenser refills for our 4 cooler stations at the clinic. Their automated bottle sanitization and tamper-proof cap seals give us total peace of mind for our patients.',
    date: '1 week ago',
  },
  {
    name: 'Nana Yaw Boateng',
    role: 'Event Organizer • Sekondi',
    rating: 5,
    comment: 'We ordered 120 bags of sachet water for a wedding reception in Sekondi. The delivery team was punctual, polite, and stacked all bags neatly. The GH₵ 1.80 price is unbeatable!',
    date: '2 weeks ago',
  },
];

export const CustomerReviews = () => {
  return (
    <section style={{ padding: '5rem 0', background: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}>
      <div className="container">
        
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 3.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#EAB308', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
            ★ ★ ★ ★ ★ <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.95rem' }}>4.9/5 Rating</span>
          </div>
          <h2 style={{ fontSize: '2.3rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            Loved by Over 10,000+ Takoradi Customers
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Hear how households, offices, and event coordinators across Western Region rely on our daily mineral water supply.
          </p>
        </div>

        {/* Review Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
        }}>
          {REVIEWS.map((rev, idx) => (
            <div
              key={idx}
              className="glass-card"
              style={{
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: '1px solid #E2E8F0',
                background: '#FAFAFA',
              }}
            >
              <div>
                <div style={{ color: '#EAB308', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
                  {'★'.repeat(rev.rating)}
                </div>
                <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: 1.6, fontStyle: 'italic', marginBottom: '1.5rem' }}>
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ color: 'var(--primary)', fontSize: '0.95rem', margin: 0 }}>
                    {rev.name}
                  </h4>
                  <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                    {rev.role}
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{rev.date}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
