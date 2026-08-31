'use client';

// app/onboarding/page.tsx
import React, { useState } from 'react';
import Link from 'next/link';

const SLIDES = [
  {
    icon: '💧',
    badge: '1. Select Products',
    title: 'Choose Pure Mineral Sachet Water & Refills',
    desc: 'Pick sealed 30-sachet bags (6¢ / 1.80 GHS per bag) or 5-gallon dispenser refills (5¢ / liter) with flexible quantity selectors.',
  },
  {
    icon: '🏭',
    badge: '2. Store Pickup',
    title: 'Order Online, Pick Up at Our Plant',
    desc: 'Place your order and pay online. Your water will be packed and ready in ~15–20 minutes at our Kwesimintsim Highways plant in Takoradi.',
  },
  {
    icon: '🏆',
    badge: '3. Track Status & Earn Rewards',
    title: 'Track Your Order & Earn Loyalty Points',
    desc: 'Get an SMS when your order is ready for pickup, track its status live, and earn reward points on every order for future discounts.',
  },
];

export default function OnboardingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const slide = SLIDES[currentSlide];

  return (
    <div className="container" style={{ padding: '4rem 1.25rem', maxWidth: '600px' }}>
      <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        {/* Animated Icon */}
        <div style={{
          width: '84px',
          height: '84px',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, #0A3D62 0%, #D4AF37 100%)',
          color: '#FFFFFF',
          fontSize: '2.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 10px 25px rgba(10, 61, 98, 0.25)',
        }}>
          {slide.icon}
        </div>

        <span className="badge badge-gold" style={{ marginBottom: '0.75rem' }}>
          {slide.badge}
        </span>

        <h1 style={{ fontSize: '1.8rem', color: 'var(--primary)', marginBottom: '0.75rem', lineHeight: 1.2 }}>
          {slide.title}
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2.5rem' }}>
          {slide.desc}
        </p>

        {/* Carousel indicator dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2.5rem' }}>
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              style={{
                width: currentSlide === idx ? '28px' : '10px',
                height: '10px',
                borderRadius: '999px',
                background: currentSlide === idx ? 'var(--primary)' : '#CBD5E1',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {currentSlide > 0 ? (
            <button onClick={prevSlide} className="btn btn-secondary btn-sm">
              ← Back
            </button>
          ) : (
            <div />
          )}

          {currentSlide < SLIDES.length - 1 ? (
            <button onClick={nextSlide} className="btn btn-primary">
              Next Step →
            </button>
          ) : (
            <Link href="/dashboard" className="btn btn-gold btn-lg" style={{ textDecoration: 'none' }}>
              Start Ordering Water 💧
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
