'use client';

// app/profile/page.tsx
import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/store/AuthContext';
import { useOrder } from '@/store/OrderContext';
import { LoyaltyCard } from '@/components/LoyaltyCard';

export default function ProfilePage() {
  const { user, updateProfile, addAddress, removeAddress } = useAuth();
  const { orders, reorder } = useOrder();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isEditing, setIsEditing] = useState(false);

  const [newStreet, setNewStreet] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [newArea, setNewArea] = useState<'Takoradi' | 'Kwesimintsim' | 'Sekondi' | 'Effia'>('Kwesimintsim');
  const [showAddAddress, setShowAddAddress] = useState(false);

  // ─── Avatar state ──────────────────────────────────────────────────────────
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar || null);
  const [avatarHover, setAvatarHover] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => avatarInputRef.current?.click();

  const handleAvatarChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate: images only, max 5 MB
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (JPG, PNG, GIF, WebP).');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Image must be under 5 MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;

        // Downscale to max 256x256 via canvas for storage efficiency
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 256;
          const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);

          setAvatarPreview(compressed);
          setAvatarSaving(true);
          updateProfile({ avatar: compressed });
          setTimeout(() => setAvatarSaving(false), 800);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
      // Reset input so same file can be re-selected
      e.target.value = '';
    },
    [updateProfile]
  );

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarPreview(null);
    updateProfile({ avatar: undefined });
  };
  // ──────────────────────────────────────────────────────────────────────────

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, email });
    setIsEditing(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet) return;
    addAddress({
      label: newStreet.split(' ')[0] + ' Address',
      street: newStreet,
      landmark: newLandmark,
      area: newArea,
    });
    setNewStreet('');
    setNewLandmark('');
    setShowAddAddress(false);
  };

  // Fallback initials avatar
  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>Customer Center</span>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
          My Account &amp; Orders
        </h1>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2rem',
        alignItems: 'flex-start',
      }}>
        {/* Left Column: Personal Profile & Loyalty */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Personal Info Card */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1.25rem' }}>

              {/* ── Avatar Picker ── */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {/* Hidden file input */}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleAvatarChange}
                  id="avatar-upload"
                />

                {/* Clickable avatar circle */}
                <div
                  onClick={handleAvatarClick}
                  onMouseEnter={() => setAvatarHover(true)}
                  onMouseLeave={() => setAvatarHover(false)}
                  title="Click to change profile picture"
                  style={{
                    position: 'relative',
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '3px solid var(--accent)',
                    boxShadow: avatarHover
                      ? '0 0 0 4px rgba(212,175,55,0.35), 0 4px 20px rgba(10,61,98,0.25)'
                      : '0 4px 15px rgba(10,61,98,0.2)',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s ease',
                    background: avatarPreview ? '#000' : 'linear-gradient(135deg, #0A3D62 0%, #1E6091 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* Avatar image or initials */}
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Profile picture"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'opacity 0.2s',
                        opacity: avatarHover ? 0.6 : 1,
                      }}
                    />
                  ) : (
                    <span style={{
                      fontSize: '1.5rem',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      letterSpacing: '-1px',
                      opacity: avatarHover ? 0.5 : 1,
                      transition: 'opacity 0.2s',
                    }}>
                      {initials}
                    </span>
                  )}

                  {/* Camera overlay on hover */}
                  {avatarHover && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '1px',
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>📷</span>
                      <span style={{
                        fontSize: '0.55rem',
                        fontWeight: 800,
                        color: '#FFFFFF',
                        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                        letterSpacing: '0.3px',
                      }}>
                        CHANGE
                      </span>
                    </div>
                  )}
                </div>

                {/* Saving indicator */}
                {avatarSaving && (
                  <div style={{
                    position: 'absolute',
                    bottom: '-2px',
                    right: '-2px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.6rem',
                    color: '#fff',
                    fontWeight: 800,
                    border: '2px solid #fff',
                    animation: 'pulse-soft 0.6s ease',
                  }}>
                    ✓
                  </div>
                )}

                {/* Remove avatar button */}
                {avatarPreview && !avatarHover && (
                  <button
                    onClick={handleRemoveAvatar}
                    title="Remove profile picture"
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#EF4444',
                      color: '#fff',
                      border: '2px solid #fff',
                      cursor: 'pointer',
                      fontSize: '0.6rem',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              {/* ── /Avatar Picker ── */}

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: 0 }}>
                    {user?.name || 'Valued Member'}
                  </h3>
                  <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
                    {user?.role?.toUpperCase() || 'CUSTOMER'}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                  Actual Ice Pure Mineral Water Member • {user?.loyaltyPoints || 50} Loyalty Pts
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '4px' }}>
                  📷 Tap your avatar to upload a photo
                </div>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn btn-secondary btn-sm"
              >
                {isEditing ? 'Cancel' : '✏️ Edit'}
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn btn-gold btn-sm">
                  Save Changes
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.92rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Name</span>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{user?.name || 'Customer'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Phone</span>
                  <span style={{ fontWeight: 700 }}>{user?.phone || 'Not set'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Email</span>
                  <span style={{ fontWeight: 600 }}>{user?.email || 'Not set'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Loyalty & Rewards Card */}
          <LoyaltyCard />

          {/* Saved Addresses */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', margin: 0 }}>
                Saved Addresses
              </h3>
              <button
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="btn btn-secondary btn-sm"
              >
                {showAddAddress ? 'Close' : '+ Add New'}
              </button>
            </div>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid #E2E8F0' }}>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>Street / Area</label>
                  <input
                    type="text"
                    required
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="input-field"
                    placeholder="House number & Street name"
                  />
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>Landmark</label>
                  <input
                    type="text"
                    value={newLandmark}
                    onChange={(e) => setNewLandmark(e.target.value)}
                    className="input-field"
                    placeholder="Opposite Shell filling station"
                  />
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>Area</label>
                  <select
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value as any)}
                    className="input-field"
                  >
                    <option value="Kwesimintsim">Kwesimintsim</option>
                    <option value="Takoradi">Takoradi Central</option>
                    <option value="Sekondi">Sekondi</option>
                    <option value="Effia">Effia Nkwanta</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Save Address</button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {user?.addresses && user.addresses.length > 0 ? (
                user.addresses.map((addr) => (
                  <div key={addr.id} style={{ background: '#F8FAFC', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>{addr.label || addr.area}</div>
                      <div style={{ fontSize: '0.82rem', color: '#475569' }}>{addr.street}</div>
                      {addr.landmark && <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Near: {addr.landmark}</div>}
                    </div>
                    <button
                      onClick={() => removeAddress(addr.id)}
                      style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '0.85rem', color: '#94A3B8' }}>No saved addresses yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Order History */}
        <div>
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              Order History ({orders.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {orders.length === 0 && (
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', textAlign: 'center', padding: '2rem 0' }}>
                  No orders yet. <Link href="/dashboard" style={{ color: 'var(--primary)', fontWeight: 700 }}>Browse products →</Link>
                </p>
              )}
              {orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    background: '#F8FAFC',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                      #{order.id}
                    </span>
                    <span className="badge badge-success">
                      ● {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.75rem' }}>
                    📅 {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>

                  <div style={{ fontSize: '0.88rem', color: '#334155', marginBottom: '0.75rem' }}>
                    {order.items.map((i) => `${i.quantity}x ${i.product.name}`).join(' + ')}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
                    <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>
                      GH₵ {order.totalAmount.toFixed(2)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/tracking?id=${order.id}`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
                        Track
                      </Link>
                      <button
                        onClick={() => reorder(order.id)}
                        className="btn btn-gold btn-sm"
                      >
                        🔁 Reorder
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
