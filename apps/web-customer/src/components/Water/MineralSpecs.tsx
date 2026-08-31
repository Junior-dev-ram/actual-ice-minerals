'use client';

// src/components/Water/MineralSpecs.tsx
import React from 'react';

const MINERAL_DATA = [
  { mineral: 'pH Level', value: '7.4', unit: 'pH scale', benefit: 'Optimal natural alkaline balance for cellular hydration' },
  { mineral: 'Total Dissolved Solids (TDS)', value: '125', unit: 'mg/L', benefit: 'Smooth, crisp taste without heavy mineral bitterness' },
  { mineral: 'Calcium (Ca²⁺)', value: '18.5', unit: 'mg/L', benefit: 'Strengthens bones, teeth, and cardiovascular function' },
  { mineral: 'Magnesium (Mg²⁺)', value: '8.2', unit: 'mg/L', benefit: 'Essential for muscle relaxation, nerves & energy synthesis' },
  { mineral: 'Potassium (K⁺)', value: '3.4', unit: 'mg/L', benefit: 'Maintains healthy fluid balance & blood pressure' },
  { mineral: 'Bicarbonates (HCO₃⁻)', value: '64.0', unit: 'mg/L', benefit: 'Supports digestive health & neutralizes stomach acidity' },
  { mineral: 'Chlorides & Sulfates', value: '< 10', unit: 'mg/L', benefit: 'Ultra-low residual trace for exceptionally light mouthfeel' },
  { mineral: 'Nitrates & Heavy Metals', value: '0.00', unit: 'mg/L', benefit: '100% Zero contaminants detected in lab testing' },
];

export const MineralSpecs = () => {
  return (
    <section style={{ padding: '5rem 0', background: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}>
      <div className="container">
        
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 3rem' }}>
          <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
            🧪 Lab-Verified Quality
          </span>
          <h2 style={{ fontSize: '2.2rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            Mineral Composition & Balance
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Naturally crisp, refreshing, and balanced for everyday hydration. Tested daily at our Kwesimintsim quality assurance laboratory.
          </p>
        </div>

        {/* Specs Table / Grid */}
        <div className="glass-card" style={{ padding: '2rem', overflowX: 'auto', marginBottom: '2.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '580px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                <th style={{ padding: '1rem', color: 'var(--primary)', fontSize: '0.95rem', fontWeight: 800 }}>
                  Mineral / Parameter
                </th>
                <th style={{ padding: '1rem', color: 'var(--primary)', fontSize: '0.95rem', fontWeight: 800 }}>
                  Concentration
                </th>
                <th style={{ padding: '1rem', color: 'var(--primary)', fontSize: '0.95rem', fontWeight: 800 }}>
                  Health & Taste Benefit
                </th>
              </tr>
            </thead>
            <tbody>
              {MINERAL_DATA.map((item, idx) => (
                <tr
                  key={item.mineral}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    background: idx % 2 === 0 ? '#FAFAFA' : '#FFFFFF',
                  }}
                >
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                    {item.mineral}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.95rem', fontWeight: 800, color: '#D4AF37' }}>
                    {item.value} <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 500 }}>{item.unit}</span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#475569' }}>
                    {item.benefit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
};
