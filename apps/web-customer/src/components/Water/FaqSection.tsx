'use client';

// src/components/Water/FaqSection.tsx
import React, { useState } from 'react';
import { COMPANY_INFO, REFERRAL_CODE_DEFAULT } from '@/lib/constants';

const FAQS = [
  {
    q: 'How many sachets are in a standard bag and what is the cost?',
    a: 'Each standard bag contains 30 individually hygienically sealed 500ml sachets. Priced at GH₵6.00 per bag (approx. GH₵0.20 per sachet).',
  },
  {
    q: 'How does the 5-Gallon Dispenser Bottle Refill work?',
    a: 'We sanitize, wash, and refill standard 18.9-liter (5-gallon) cooler bottles with mineral-enriched purified water at GH₵5.00 per refill. Bring your empty bottle to our Kwesimintsim plant and we’ll swap it for a freshly filled and sealed bottle on the spot.',
  },
  {
    q: 'Where is your store and how does pickup work?',
    a: 'Our plant is at Kwesimintsim Highways (Opposite Risen Christ Church), Takoradi. Place your order online, pay, and your order will be ready in approximately 15–20 minutes. We’ll send an SMS when it’s ready for you to collect at the counter.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept MTN MoMo, Telecel Cash, AirtelTigo Money, Visa/Mastercard debit cards (all secured via Paystack), and cash at the pickup counter when you collect your order.',
  },
  {
    q: 'What are your operating hours for order pickup?',
    a: 'We are open Monday through Saturday from 6:00 AM to 7:00 PM, and Sundays from 8:00 AM to 4:00 PM at our Kwesimintsim plant.',
  },
  {
    q: 'Is Actual Man Water certified by the Ghana FDA?',
    a: 'Yes. Our purification plant and packaging facility operate under rigorous FDA Ghana and Ghana Standards Authority (GSA) guidelines with multi-stage Reverse Osmosis, Activated Carbon, and UV Sterilization.',
  },
];

export const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section style={{ padding: '5rem 0', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
      <div className="container" style={{ maxWidth: '840px' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
            ❓ Got Questions?
          </span>
          <h2 style={{ fontSize: '2.3rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Everything you need to know about our mineral water, hygiene standards, and store pickup process.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '3rem' }}>
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '1.25rem 1.75rem',
                  border: isOpen ? '1.5px solid var(--primary-light)' : '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => toggle(idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <h3 style={{ fontSize: '1.05rem', color: isOpen ? 'var(--primary)' : '#1E293B', margin: 0, fontWeight: 700 }}>
                    {faq.q}
                  </h3>
                  <span style={{
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    color: isOpen ? 'var(--accent)' : '#94A3B8',
                    transition: 'transform 0.2s ease',
                    transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                  }}>
                    +
                  </span>
                </div>

                {isOpen && (
                  <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.6, marginTop: '0.75rem', marginBottom: '0.25rem' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Still have questions banner */}
        <div style={{
          background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
          color: '#FFFFFF',
          borderRadius: '16px',
          padding: '2rem',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}>
          <div style={{ textAlign: 'left' }}>
            <h4 style={{ fontSize: '1.2rem', margin: '0 0 0.3rem' }}>Have a special delivery request?</h4>
            <p style={{ fontSize: '0.85rem', color: '#CBD5E1', margin: 0 }}>
              Speak directly with our Kwesimintsim depot dispatch coordinator.
            </p>
          </div>
          <a
            href={`https://wa.me/233244927765?text=Hello%20Actual%20Man%20Water,%20I%20have%20a%20question%20about%20your%20water%20delivery.`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-gold"
            style={{ fontWeight: 800, textDecoration: 'none' }}
          >
            💬 Chat on WhatsApp
          </a>
        </div>

      </div>
    </section>
  );
};
