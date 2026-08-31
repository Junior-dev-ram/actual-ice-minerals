'use client';

// src/components/Water/PurificationStages.tsx
import React, { useState } from 'react';

const STAGES = [
  {
    step: '01',
    icon: '🏞️',
    title: 'Protected Artesian Source',
    tagline: 'Deep aquifer extraction',
    desc: 'Our water is tapped from deep, naturally shielded subterranean aquifers free from surface runoff, industrial chemicals, or microbial contaminants.',
  },
  {
    step: '02',
    icon: '⏳',
    title: 'Dual Silica Sand Beds',
    tagline: 'Multi-layer particulate filtration',
    desc: 'High-density quartz silica sand layers trap micro-sediments, suspended solids, and turbidity down to 20 microns.',
  },
  {
    step: '03',
    icon: '🖤',
    title: 'Activated Carbon Absorption',
    tagline: 'Odor & chlorine elimination',
    desc: 'Premium organic coconut-shell carbon absorbs residual organics, chlorine compounds, and any unwanted tastes, leaving crisp neutral water.',
  },
  {
    step: '04',
    icon: '🔬',
    title: 'Reverse Osmosis (0.0001μm)',
    tagline: 'Molecular-level barrier',
    desc: 'Water is forced through high-pressure semi-permeable membranes to eliminate heavy metals, dissolved solids, nitrates, and microscopic contaminants.',
  },
  {
    step: '05',
    icon: '✨',
    title: 'Mineral Remineralization',
    tagline: 'Electrolyte balance & pH 7.4',
    desc: 'Essential natural minerals (Calcium, Magnesium, Potassium) are precisely re-infused to achieve refreshing taste and natural alkaline balance.',
  },
  {
    step: '06',
    icon: '⚡',
    title: 'Intense UV Sterilization',
    tagline: '99.99% germicidal protection',
    desc: 'High-output Ultraviolet (UV-C) chambers neutralize all bacteria, viruses, and pathogens without chemical additives or byproducts.',
  },
  {
    step: '07',
    icon: '🛡️',
    title: 'Hermetic Tamper-Proof Sealing',
    tagline: 'Sanitized automated packaging',
    desc: 'Dispenser bottles and food-grade sachet bags are sanitized and vacuum-sealed in a positive-pressure cleanroom under FDA Ghana standards.',
  },
];

export const PurificationStages = () => {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <section style={{ padding: '5rem 0', background: 'linear-gradient(180deg, #0A3D62 0%, #062338 100%)', color: '#FFFFFF' }}>
      <div className="container">
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3.5rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>
            🔬 The Science of Pure Hydration
          </span>
          <h2 style={{ fontSize: '2.4rem', color: '#FFFFFF', marginBottom: '0.75rem' }}>
            Our 7-Stage Purification Process
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: 1.6 }}>
            Every drop of Actual Man Water passes through rigorous multi-barrier filtration, UV sterilization, and mineral balancing at our Kwesimintsim plant.
          </p>
        </div>

        {/* Interactive Steps Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem',
        }}>
          {STAGES.map((st, idx) => {
            const isActive = activeStage === idx;
            return (
              <div
                key={st.step}
                onClick={() => setActiveStage(idx)}
                style={{
                  background: isActive ? 'rgba(212, 175, 55, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: isActive ? '1.5px solid var(--accent)' : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '16px',
                  padding: '1.75rem 1.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{
                    fontSize: '1.75rem',
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {st.icon}
                  </span>
                  <span style={{ fontFamily: 'monospace', fontSize: '1.25rem', fontWeight: 900, color: isActive ? 'var(--accent)' : '#64748B' }}>
                    {st.step}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.15rem', color: '#FFFFFF', marginBottom: '0.25rem' }}>
                  {st.title}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#D4AF37', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                  {st.tagline}
                </div>
                <p style={{ fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.5, margin: 0 }}>
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Official Water Production Directional Chart Diagram */}
        <div style={{
          marginBottom: '3rem',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '20px',
          border: '1.5px solid rgba(212, 175, 55, 0.3)',
          overflow: 'hidden',
          padding: '1.5rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span className="badge badge-gold" style={{ marginBottom: '0.3rem' }}>Factory Verified Process</span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.3rem', margin: 0 }}>
                Actual Ice Water Production Directional Flow
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: '0.2rem 0 0' }}>
                Raw Water Tanks → Sand &amp; Carbon / Resin Filters → Reverse Osmosis → Treated Water Tanks → Cartridge Filters → Toyo Packaging Machine
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', color: '#F3E5AB', background: 'rgba(212, 175, 55, 0.2)', padding: '0.3rem 0.75rem', borderRadius: '8px', fontWeight: 700 }}>
              📍 Takoradi Facility
            </span>
          </div>

          <div style={{
            position: 'relative',
            width: '100%',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.1)',
            background: '#0F172A',
          }}>
            <img
              src="/images/production-chart.jpg"
              alt="Actual Ice Water Production Directional Chart showing Raw Water Tanks, Reverse Osmosis, and Toyo Machine"
              style={{
                width: '100%',
                maxHeight: '480px',
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto',
              }}
            />
          </div>
        </div>

        {/* FDA Ghana Certified Assurance Box */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.06)',
          border: '1px dashed rgba(212, 175, 55, 0.4)',
          borderRadius: '16px',
          padding: '1.5rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2.5rem' }}>🛡️</div>
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '1.1rem', margin: 0 }}>
                Certified & Laboratory Tested Daily
              </h4>
              <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0 }}>
                Compliant with Ghana Standards Authority (GSA) and Food & Drugs Authority (FDA) mineral water guidelines.
              </p>
            </div>
          </div>

          <a href="#products-section" className="btn btn-gold btn-sm" style={{ fontWeight: 800 }}>
            💧 Order Pure Water Now
          </a>
        </div>

      </div>
    </section>
  );
};
