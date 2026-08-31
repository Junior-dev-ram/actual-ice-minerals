'use client';

// app/auth/signup/page.tsx
import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/store/AuthContext';

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const { signup, verifyEmail, sendEmailOtp, isLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [otpError, setOtpError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStartRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!formData.location.trim()) {
      setErrorMessage('Location / Delivery address is required.');
      return;
    }

    if (!formData.phone.trim() || formData.phone.trim().length < 8) {
      setErrorMessage('Please enter a valid Ghanaian phone number (e.g. 0244927765).');
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    const result = await signup({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      location: formData.location,
      password: formData.password,
      referralCode: formData.referralCode,
    });

    if (result.success) {
      setOtpPreview(result.otpPreview || null);
      setShowOtpModal(true);
      startTimer();
    } else {
      setErrorMessage(result.error || 'Registration failed. Please check your details.');
    }
  };

  const startTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');

    if (!otpCode || otpCode.length < 4) {
      setOtpError('Please enter the verification code sent to your email.');
      return;
    }

    const res = await verifyEmail(formData.email, otpCode);
    if (res.success) {
      const dest = redirectTarget || res.redirectUrl || '/dashboard';
      router.push(dest);
    } else {
      setOtpError(res.error || 'Invalid or expired verification code.');
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setIsResending(true);
    const res = await sendEmailOtp(formData.email);
    setIsResending(false);
    if (res.otpPreview) {
      setOtpPreview(res.otpPreview);
    }
    startTimer();
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#F8FAFC',
    }}>
      {/* ── Left Panel: Factory Production Floor Photo ── */}
      <div style={{
        flex: '0 0 45%',
        position: 'relative',
        overflow: 'hidden',
        display: 'none',
      }}
        className="auth-photo-panel"
      >
        <img
          src="/images/factory-production.jpg"
          alt="Actual Ice state-of-the-art production floor"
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
          background: 'linear-gradient(to bottom, rgba(10,61,98,0.35) 0%, rgba(6,35,56,0.85) 100%)',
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
            Purity You Can Trust.<br />Hygienically Sealed.
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', margin: 0, lineHeight: 1.6 }}>
            Every sachet and 5-gallon refill is produced with reverse osmosis &amp; UV sterilization right here in Takoradi.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            {['🧪 FDA Standard', '💎 7-Stage Purified', '🎁 +50 Pts Bonus'].map(tag => (
              <span key={tag} style={{ background: 'rgba(212,175,55,0.25)', border: '1px solid rgba(212,175,55,0.5)', color: '#F3E5AB', padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600 }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Sign-up Form ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.5rem',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: '480px' }}>
          <div className="glass-card" style={{ padding: '2.25rem 2rem', position: 'relative' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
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
          <span className="badge badge-gold" style={{ marginBottom: '0.5rem' }}>
            🎁 Welcome Bonus: +50 Free Points
          </span>
          <h1 style={{ fontSize: '1.85rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
            Create Customer Account
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            {redirectTarget === '/checkout'
              ? 'Complete signup to place your water order. Your cart is preserved!'
              : 'Join Actual Ice Mineral Water for fast delivery & rewards'}
          </p>
        </div>

        {errorMessage && (
          <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem', border: '1px solid #FCA5A5' }}>
            ⚠️ {errorMessage}
          </div>
        )}

        <form onSubmit={handleStartRegistration} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. Kwame Mensah"
            />
          </div>

          {/* Email Address */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
              Email Address * (for verification & receipts)
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. name@gmail.com"
            />
          </div>

          {/* Location / Address */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
              Delivery Location / Address in Takoradi *
            </label>
            <input
              type="text"
              name="location"
              required
              value={formData.location}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. Kwesimintsim Highway near Shell, Takoradi"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
              Phone Number * (MTN MoMo / Telecel)
            </label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              className="input-field"
              placeholder="024 492 7765"
            />
          </div>

          {/* Password & Confirm */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Password (min 8) *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input-field"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Confirm Password *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-field"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '0.75rem', cursor: 'pointer' }}
            >
              {showPassword ? 'Hide Passwords 🔒' : 'Show Passwords 👁️'}
            </button>
          </div>

          {/* Referral Promo Code */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
              Referral Code (Optional)
            </label>
            <input
              type="text"
              name="referralCode"
              value={formData.referralCode}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. ACTUAL20"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-gold btn-lg"
            style={{ width: '100%', fontWeight: 800, marginTop: '0.5rem' }}
          >
            {isLoading ? 'Creating Account...' : '⚡ Verify Email & Create Account'}
          </button>
        </form>

        <div style={{
          borderTop: '1px solid #E2E8F0',
          marginTop: '1.5rem',
          paddingTop: '1.25rem',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: '#64748B',
        }}>
          Already have an account?{' '}
          <Link
            href={redirectTarget ? `/auth/signin?redirect=${encodeURIComponent(redirectTarget)}` : '/auth/signin'}
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            Sign In Here
          </Link>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10, 61, 98, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem',
        }}>
          <div className="glass-card" style={{ maxWidth: '420px', width: '100%', padding: '2.25rem 1.75rem', background: '#FFFFFF', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📧</div>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
              Verify Your Email Address
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
              We sent a 6-digit verification code to: <br />
              <strong style={{ color: 'var(--primary)' }}>{formData.email}</strong>
            </p>

            {otpPreview && (
              <div style={{ background: '#EFF6FF', border: '1px dashed #3B82F6', borderRadius: '10px', padding: '0.75rem', marginBottom: '1.25rem', fontSize: '0.85rem', color: '#1E40AF' }}>
                🔑 Code Preview: <strong style={{ letterSpacing: '2px' }}>{otpPreview}</strong>
                <button
                  type="button"
                  onClick={() => setOtpCode(otpPreview)}
                  style={{ marginLeft: '8px', padding: '2px 8px', background: '#3B82F6', color: '#FFF', border: 'none', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  Auto Fill
                </button>
              </div>
            )}

            {otpError && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.6rem', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '1rem' }}>
                ⚠️ {otpError}
              </div>
            )}

            <form onSubmit={handleVerifyOtp}>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="input-field"
                placeholder="Enter 6-digit code"
                style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '6px', fontWeight: 800, marginBottom: '1.25rem' }}
              />

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', fontWeight: 800, marginBottom: '1rem' }}>
                Confirm & Activate Account
              </button>

              <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
                Didn&apos;t receive code?{' '}
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isResending}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {isResending ? 'Sending...' : 'Resend Code'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
        </div>
      </div>

      {/* Responsive CSS for photo panel */}
      <style>{`
        @media (min-width: 860px) {
          .auth-photo-panel { display: block !important; }
        }
      `}</style>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Loading Sign Up...</div>}>
      <SignUpContent />
    </Suspense>
  );
}
