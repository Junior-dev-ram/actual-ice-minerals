'use client';

// src/components/Water/FactoryShowcase.tsx
import React from 'react';

export const FactoryShowcase = () => {
  return (
    <section style={{
      padding: '5rem 0',
      background: '#FFFFFF',
      borderTop: '1px solid #E2E8F0',
      borderBottom: '1px solid #E2E8F0',
    }}>
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>
            🏭 Behind The Scenes at Takoradi Depot
          </span>
          <h2 style={{ fontSize: '2.4rem', color: 'var(--primary)', marginBottom: '0.8rem', lineHeight: 1.2 }}>
            Hygiene, Teamwork &amp; Daily Fresh Packaging
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
            Take a look inside our Kwesimintsim production facility where every single sachet is filtered, packed, inspected, and loaded fresh daily for dispatch across the Western Region.
          </p>
        </div>

        {/* 3-Column Photo Gallery */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
        }}>
          {/* Card 1: Toyo Machine Packaging */}
          <div className="glass-card" style={{
            overflow: 'hidden',
            padding: 0,
            borderRadius: '20px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 8px 24px rgba(10, 61, 98, 0.08)',
          }}>
            <div style={{ position: 'relative', width: '100%', height: '280px', overflow: 'hidden', background: '#0F172A' }}>
              <img
                src="/images/factory-floor.jpg"
                alt="Actual Ice packaging line with automated Toyo machine"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                top: '1rem',
                left: '1rem',
                background: 'rgba(10, 61, 98, 0.85)',
                backdropFilter: 'blur(8px)',
                color: '#F3E5AB',
                padding: '0.3rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}>
                🤖 High-Speed Packaging Line
              </div>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem' }}>
                Toyo Automatic Sealing Station
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                Hygienic hands-free water filling into food-grade 500ml film, immediately packed in sealed bundles of 30 sachets.
              </p>
            </div>
          </div>

          {/* Card 2: Quality Inspection & Team */}
          <div className="glass-card" style={{
            overflow: 'hidden',
            padding: 0,
            borderRadius: '20px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 8px 24px rgba(10, 61, 98, 0.08)',
          }}>
            <div style={{ position: 'relative', width: '100%', height: '280px', overflow: 'hidden', background: '#0F172A' }}>
              <img
                src="/images/factory-team.jpg"
                alt="Actual Ice trained staff organizing daily production"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                top: '1rem',
                left: '1rem',
                background: 'rgba(212, 175, 55, 0.9)',
                color: '#0A3D62',
                padding: '0.3rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: 800,
              }}>
                👷 Dedicated Factory Team
              </div>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem' }}>
                Strict Cleanliness &amp; Hairnet Protocols
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                Every staff member adheres to strict sanitary standards, clean gear, and regular health certifications for pure quality.
              </p>
            </div>
          </div>

          {/* Card 3: Rapid Loading & Dispatch */}
          <div className="glass-card" style={{
            overflow: 'hidden',
            padding: 0,
            borderRadius: '20px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 8px 24px rgba(10, 61, 98, 0.08)',
          }}>
            <div style={{ position: 'relative', width: '100%', height: '280px', overflow: 'hidden', background: '#0F172A' }}>
              <img
                src="/images/factory-delivery.jpg"
                alt="Actual Ice distribution truck loading bags for Takoradi delivery"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                top: '1rem',
                left: '1rem',
                background: 'rgba(16, 185, 129, 0.9)',
                color: '#FFFFFF',
                padding: '0.3rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: 800,
              }}>
                🚚 Fast Depot Dispatch
              </div>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem' }}>
                Same-Day Tricycle &amp; Van Loading
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                Direct loading from our Kwesimintsim depot to dispatch vans and tricycles for lightning-fast deliveries to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
