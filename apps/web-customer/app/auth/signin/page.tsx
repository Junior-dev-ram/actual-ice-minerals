'use client';

// app/auth/signin/page.tsx
import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/store/AuthContext';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const { login, isLoading } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Please enter your email address or phone number.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    const result = await login(identifier, password, rememberMe);

    if (result.success) {
      if (result.role === 'admin' || result.role === 'staff') {
        setSuccessMessage(`✓ Authenticated as ${result.role?.toUpperCase()}. Opening Staff Operations Portal...`);
        setTimeout(() => {
          router.push(result.redirectUrl || '/admin');
        }, 600);
      } else {
        const dest = redirectTarget || result.redirectUrl || '/dashboard';
        setSuccessMessage('✓ Welcome back! Resuming your order...');
        setTimeout(() => {
          router.push(dest);
        }, 600);
      }
    } else {
      setErrorMessage(result.error || 'Invalid email/phone or password.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#F8FAFC',
    }}>
      {/* ── Left Panel: Factory Delivery Photo ── */}
      <div style={{
        flex: '0 0 48%',
        position: 'relative',
        overflow: 'hidden',
        display: 'none',  /* hidden on mobile, shown on desktop via media trick below */
      }}
        className="auth-photo-panel"
      >
        <img
          src="/images/factory-delivery.jpg"
          alt="Actual Ice delivery team at work"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />
        {/* Dark gradient overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(10,61,98,0.3) 0%, rgba(6,35,56,0.75) 100%)',
        }} />
        {/* Branding overlay text */}
        <div style={{
          position: 'absolute',
          bottom: '3rem',
          left: '2.5rem',
          right: '2.5rem',
          color: '#FFFFFF',
        }}>
          <img src="/brand/actual-ice-logo.png" alt="Actual Ice" style={{ width: '64px', height: '64px', objectFit: 'contain', background: '#FFF', borderRadius: '12px', padding: '4px', marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, margin: '0 0 0.5rem', lineHeight: 1.2 }}>
            Pure Water.<br />Delivered Fast.
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
            Same-day delivery across Takoradi &amp; Kwesimintsim.<br />
            Trusted by hundreds of homes &amp; businesses.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            {['🏠 Home Delivery', '🏢 Office Supply', '⚡ Same-Day'].map(tag => (
              <span key={tag} style={{ background: 'rgba(212,175,55,0.25)', border: '1px solid rgba(212,175,55,0.5)', color: '#F3E5AB', padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600 }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Sign-in Form ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div className="glass-card" style={{ padding: '2.5rem 2rem', position: 'relative', overflow: 'hidden' }}>

            {/* Brand Header */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{
                position: 'relative',
                width: '80px',
                height: '80px',
                borderRadius: '18px',
                background: '#FFFFFF',
                margin: '0 auto 1.25rem',
                boxShadow: '0 8px 24px rgba(10, 61, 98, 0.15)',
                border: '2px solid #E2E8F0',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
              }}>
                <img src="/brand/actual-ice-logo.png" alt="Actual Ice Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Account Sign In
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Actual Ice Mineral Company • Takoradi
              </p>
            </div>

            {/* Redirect Notice */}
            {redirectTarget === '/checkout' && (
              <div style={{ background: '#FEF3C7', color: '#92400E', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.84rem', marginBottom: '1.25rem', border: '1px solid #FCD34D' }}>
                🛒 Please sign in to place your order. Your cart is preserved!
              </div>
            )}

            {errorMessage && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem', border: '1px solid #FCA5A5' }}>
                ⚠️ {errorMessage}
              </div>
            )}
            {successMessage && (
              <div style={{ background: '#ECFDF5', color: '#047857', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem', border: '1px solid #6EE7B7', fontWeight: 600 }}>
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  Email Address or Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="input-field"
                  placeholder="e.g. name@gmail.com or 0244927765"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>Password</label>
                  <Link href="/auth/forgot-password" style={{ fontSize: '0.78rem', color: 'var(--primary-light)', fontWeight: 600 }}>
                    Forgot password?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
                    placeholder="••••••••"
                    style={{ paddingRight: '45px' }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#64748B' }}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️' : '🔒'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id="rememberMe" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
                <label htmlFor="rememberMe" style={{ fontSize: '0.84rem', color: '#475569', cursor: 'pointer' }}>
                  Remember me (extend session for 30 days)
                </label>
              </div>

              <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg" style={{ width: '100%', fontWeight: 800 }}>
                {isLoading ? 'Verifying Credentials...' : 'Sign In'}
              </button>
            </form>

            <div style={{ borderTop: '1px solid #E2E8F0', marginTop: '1.75rem', paddingTop: '1.25rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748B' }}>
              Don&apos;t have an account?{' '}
              <Link href={redirectTarget ? `/auth/signup?redirect=${encodeURIComponent(redirectTarget)}` : '/auth/signup'}
                style={{ color: 'var(--primary)', fontWeight: 700 }}
              >
                Create Account (+50 Pts Free)
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive CSS for photo panel */}
      <style>{`
        @media (min-width: 768px) {
          .auth-photo-panel { display: block !important; }
        }
      `}</style>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Loading Sign In...</div>}>
      <SignInContent />
    </Suspense>
  );
}
