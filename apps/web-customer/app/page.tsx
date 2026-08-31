'use client';

// app/page.tsx
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PRODUCTS, COMPANY_INFO, REFERRAL_CODE_DEFAULT } from '@/lib/constants';
import { ProductCard } from '@/components/ProductCard';
import { LoyaltyCard } from '@/components/LoyaltyCard';
import { WaterCalculator } from '@/components/Water/WaterCalculator';
import { SubscriptionBuilder } from '@/components/Water/SubscriptionBuilder';
import { PurificationStages } from '@/components/Water/PurificationStages';
import { FactoryShowcase } from '@/components/Water/FactoryShowcase';
import { MineralSpecs } from '@/components/Water/MineralSpecs';
import { CommercialSupply } from '@/components/Water/CommercialSupply';
import { CustomerReviews } from '@/components/Water/CustomerReviews';
import { FaqSection } from '@/components/Water/FaqSection';
import { useCart } from '@/store/CartContext';
import { useOrder } from '@/store/OrderContext';

export default function HomePage() {
  const { items } = useCart();
  const { orders, reorder } = useOrder();
  const [activeTab, setActiveTab] = useState<'all' | 'sachet' | 'dispenser'>('all');

  const filteredProducts = PRODUCTS.filter((p) => {
    if (activeTab === 'all') return true;
    return p.category === activeTab;
  });

  const lastOrder = orders[0];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{
        background: 'linear-gradient(135deg, #0A3D62 0%, #1E6091 60%, #062338 100%)',
        color: '#FFFFFF',
        padding: '4.5rem 0 3.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Ambient Glow */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '450px',
          height: '450px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.25) 0%, rgba(10, 61, 98, 0) 70%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '3rem',
            alignItems: 'center',
          }}>
            {/* Left Hero Text */}
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212, 175, 55, 0.2)', border: '1px solid rgba(212, 175, 55, 0.4)', padding: '0.35rem 0.85rem', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700, color: '#F3E5AB', marginBottom: '1.25rem' }}>
                <span>✨ TAKORADI’S LEADING MINERAL WATER PURIFICATION PLANT</span>
              </div>

              <h1 style={{
                fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                marginBottom: '1.25rem',
                color: '#FFFFFF',
              }}>
                Pure Natural Hydration, <br />
                <span style={{
                  background: 'linear-gradient(90deg, #F3E5AB 0%, #D4AF37 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  Delivered In Minutes.
                </span>
              </h1>

              <p style={{
                fontSize: '1.1rem',
                color: '#CBD5E1',
                lineHeight: 1.6,
                marginBottom: '2rem',
                maxWidth: '520px',
              }}>
                Ultra-filtered mineral sachet bags at just <strong>6¢ (0.06 GHS)</strong> per sachet / <strong>GH₵ 1.80 per bag (30s)</strong> and dispenser refills at <strong>5¢ / liter (~GH₵ 0.95 per 5-Gallon)</strong>. Direct from our Kwesimintsim Highway plant.
              </p>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '2.5rem' }}>
                <a href="#products-section" className="btn btn-gold btn-lg">
                  💧 Order Sachet Bags & Refills
                </a>
                <Link href="/tracking" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)' }}>
                  📍 Track Active Delivery
                </Link>
              </div>

              {/* Highlight Badges */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>GH₵ 1.80</div>
                  <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Per Sachet Bag (30 pcs)</div>
                </div>
                <div style={{ width: '1px', background: 'rgba(255,255,255,0.15)' }} />
                <div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>GH₵ 0.95</div>
                  <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Per 5-Gallon Refill</div>
                </div>
                <div style={{ width: '1px', background: 'rgba(255,255,255,0.15)' }} />
                <div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10B981' }}>25 - 45 Mins</div>
                  <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Tricycle Delivery Speed</div>
                </div>
              </div>
            </div>

            {/* Right Hero Card / Quick Order Desk */}
            <div>
              <div className="glass-card" style={{
                background: 'rgba(255, 255, 255, 0.96)',
                padding: '2rem',
                boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <span className="badge badge-gold">⚡ Express Dispatch Desk</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 700 }}>● Plant Open & Dispatching</span>
                </div>

                <h3 style={{ fontSize: '1.35rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                  Order Water for Pickup Today
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
                  Select your quantity, pay online, and pick up your order at our Kwesimintsim Highways plant in Takoradi — ready in ~15–20 minutes.
                </p>

                {/* Sachet Quick Pick */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                    💧
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>Sachet Water Bags (30s)</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>GH₵ 1.80 / bag • 6¢ per sachet</div>
                  </div>
                  <Link href="/cart" className="btn btn-primary btn-sm">
                    Order Bags
                  </Link>
                </div>

                {/* Dispenser Quick Pick */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#D4AF37', color: '#0A3D62', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                    🔄
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>Dispenser Bottle Refill</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>GH₵ 0.95 / refill • 5-Gallon</div>
                  </div>
                  <Link href="/cart" className="btn btn-gold btn-sm">
                    Refill Now
                  </Link>
                </div>

                {/* Repeat Last Order Button */}
                {lastOrder && (
                  <button
                    onClick={() => reorder(lastOrder.id)}
                    className="btn btn-secondary"
                    style={{ width: '100%', fontWeight: 700, fontSize: '0.9rem' }}
                  >
                    🔁 Repeat Last Order ({lastOrder.items.length} items • GH₵ {lastOrder.totalAmount.toFixed(2)})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SMART HYDRATION CALCULATOR SECTION */}
      <section style={{ padding: '4rem 0 2rem' }}>
        <div className="container">
          <WaterCalculator />
        </div>
      </section>

      {/* 3. PRODUCT CATALOG SECTION */}
      <section id="products-section" style={{ padding: '4rem 0' }}>
        <div className="container">
          {/* Section Header */}
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.5rem' }}>
            <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
              Factory Direct Products
            </span>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
              Our Signature Mineral Water
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Processed through our 7-stage purification system, enriched with essential minerals, and hygienically sealed under rigorous quality control.
            </p>

            {/* Filter Tabs */}
            <div style={{ display: 'inline-flex', background: '#E2E8F0', padding: '4px', borderRadius: '12px', marginTop: '1.5rem' }}>
              <button
                onClick={() => setActiveTab('all')}
                style={{
                  background: activeTab === 'all' ? 'var(--primary)' : 'transparent',
                  color: activeTab === 'all' ? '#FFFFFF' : '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.5rem 1.25rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                All Products
              </button>
              <button
                onClick={() => setActiveTab('sachet')}
                style={{
                  background: activeTab === 'sachet' ? 'var(--primary)' : 'transparent',
                  color: activeTab === 'sachet' ? '#FFFFFF' : '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.5rem 1.25rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                💧 Sachet Water Bags
              </button>
              <button
                onClick={() => setActiveTab('dispenser')}
                style={{
                  background: activeTab === 'dispenser' ? 'var(--primary)' : 'transparent',
                  color: activeTab === 'dispenser' ? '#FFFFFF' : '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.5rem 1.25rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                🔄 Dispenser Refills
              </button>
            </div>
          </div>

          {/* Product Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '2rem',
            marginBottom: '3rem',
          }}>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Loyalty & Rewards Banner */}
          <LoyaltyCard />
        </div>
      </section>

      {/* 4. AUTO-HYDRATE RECURRING SUBSCRIPTION PLAN */}
      <SubscriptionBuilder />

      {/* 5. 7-STAGE PURIFICATION PROCESS */}
      <PurificationStages />

      {/* 6. REAL FACTORY & PRODUCTION SHOWCASE */}
      <FactoryShowcase />

      {/* 7. MINERAL & ELECTROLYTE LAB ANALYSIS */}
      <MineralSpecs />

      {/* 7. COMMERCIAL & BULK SUPPLY */}
      <CommercialSupply />

      {/* 7. CUSTOMER TESTIMONIALS */}
      <CustomerReviews />

      {/* 8. FAQ ACCORDION */}
      <FaqSection />
    </div>
  );
}
