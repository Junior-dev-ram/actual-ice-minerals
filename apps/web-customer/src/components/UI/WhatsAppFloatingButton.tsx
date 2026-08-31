'use client';

// src/components/UI/WhatsAppFloatingButton.tsx
import React, { useState } from 'react';

export const WhatsAppFloatingButton = () => {
  const [isHovered, setIsHovered] = useState(false);
  const phoneNumber = '233244927765';
  const defaultMsg = encodeURIComponent('Hello Actual Man Water! I am visiting your website and would like assistance with an order / delivery in Takoradi.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultMsg}`;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 999,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}
    >
      {/* Tooltip / Prompt bubble on hover */}
      {isHovered && (
        <div
          style={{
            background: '#FFFFFF',
            color: '#0F172A',
            padding: '0.5rem 0.85rem',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            fontSize: '0.82rem',
            fontWeight: 700,
            border: '1px solid #E2E8F0',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
          Chat Live on WhatsApp
        </div>
      )}

      {/* Floating Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Chat with Actual Ice Mineral Company on WhatsApp"
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          boxShadow: '0 10px 25px rgba(37, 211, 102, 0.45)',
          textDecoration: 'none',
          transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease',
          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
        }}
      >
        💬
      </a>
    </div>
  );
};
