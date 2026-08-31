'use client';

// app/auth/forgot-password/page.tsx
import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/store/AuthContext';

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [previewLink, setPreviewLink] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      setIsLoading(false);
      return;
    }

    const res = await forgotPassword(email);
    setIsLoading(false);

    if (res.success) {
      setSuccessMessage(res.message || 'Password reset link sent! Check your inbox.');
      if (res.resetLinkPreview) {
        setPreviewLink(res.resetLinkPreview);
      }
    } else {
      setErrorMessage(res.error || 'Failed to process request.');
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.25rem 5rem', maxWidth: '460px' }}>
      <div className="glass-card" style={{ padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            position: 'relative',
            width: '80px',
            height: '80px',
            borderRadius: '18px',
            background: '#FFFFFF',
            margin: '0 auto 1rem',
            boxShadow: '0 8px 24px rgba(10, 61, 98, 0.15)',
            border: '2px solid #E2E8F0',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
          }}>
            <img
              src="/brand/actual-ice-logo.png"
              alt="Actual Ice Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
            Reset Your Password
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Enter your registered email and we&apos;ll send you a password reset link (expires in 20 minutes).
          </p>
        </div>

        {errorMessage && (
          <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            ⚠️ {errorMessage}
          </div>
        )}

        {successMessage && (
          <div style={{ background: '#ECFDF5', color: '#047857', padding: '1rem', borderRadius: '10px', fontSize: '0.88rem', marginBottom: '1.5rem', border: '1px solid #6EE7B7' }}>
            ✓ {successMessage}
            {previewLink && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #A7F3D0' }}>
                <a href={previewLink} style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}>
                  → Open Reset Link Directly (Dev Preview)
                </a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
              Your Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="e.g. name@gmail.com"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', fontWeight: 800 }}
          >
            {isLoading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
          </button>
        </form>

        <div style={{
          borderTop: '1px solid #E2E8F0',
          marginTop: '1.75rem',
          paddingTop: '1.25rem',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: '#64748B',
        }}>
          Remember your password?{' '}
          <Link href="/auth/signin" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
