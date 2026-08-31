'use client';

// src/components/ProductCard.tsx
import React, { useState } from 'react';
import { Product } from '@/types';
import { useCart } from '@/store/CartContext';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState<number>(product.minQuantity);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number>(0);
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);

  const selectedOption = product.options?.[selectedOptionIndex];

  const handleOptionChange = (index: number) => {
    setSelectedOptionIndex(index);
    if (product.options?.[index]) {
      setQuantity(product.options[index].quantity);
    }
  };

  const handleIncrement = () => setQuantity((prev) => prev + product.increment);
  const handleDecrement = () => {
    setQuantity((prev) => Math.max(product.minQuantity, prev - product.increment));
  };

  /** Bundle total for a specific option (used in option pills) */
  const bundleTotal = (optionIndex: number): string => {
    const opt = product.options?.[optionIndex];
    if (!opt) return '';
    const raw = opt.quantity * product.price;
    const discount = opt.discountPercent || 0;
    return (raw - (raw * discount) / 100).toFixed(2);
  };

  /** Dynamic total based on current quantity + selected discount */
  const calculateSubtotal = (): string => {
    const raw = quantity * product.price;
    const discount = selectedOption?.discountPercent || 0;
    const final = raw - (raw * discount) / 100;
    return final.toFixed(2);
  };

  const savingsAmount = (): string | null => {
    const discount = selectedOption?.discountPercent || 0;
    if (!discount) return null;
    const raw = quantity * product.price;
    return (raw * discount / 100).toFixed(2);
  };

  const handleAddToCart = () => {
    addItem(product, quantity, selectedOption?.label);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const handleBuyNow = () => {
    addItem(product, quantity, selectedOption?.label);
    router.push('/checkout');
  };

  return (
    <div className="glass-card" style={{
      padding: '1.75rem',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Top row: category badge + primary price */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <span className="badge badge-gold">
          {product.category === 'sachet' ? '💧 Sachet Water (30s)' : '🔄 Dispenser Refill'}
        </span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>
            {product.priceFormatted}
          </div>
          {product.pricePerUnit && (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>
              {product.pricePerUnit}
            </div>
          )}
        </div>
      </div>

      {/* Product Image & Title */}
      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.1rem' }}>
        <div style={{
          width: '120px',
          height: '120px',
          borderRadius: '14px',
          overflow: 'hidden',
          background: '#E2E8F0',
          flexShrink: 0,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
        }}>
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
        <div>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.2rem', lineHeight: 1.2 }}>
            {product.name}
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
            {product.tagline}
          </p>
        </div>
      </div>

      {/* Description */}
      <p style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.55, marginBottom: '1.1rem' }}>
        {product.description}
      </p>

      {/* Package Option Selector — shows calculated bundle total on each pill */}
      {product.options && product.options.length > 0 && (
        <div style={{ marginBottom: '1.15rem' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.45rem', letterSpacing: '0.04em' }}>
            Select Package Bundle
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {product.options.map((opt, idx) => {
              const isSelected = selectedOptionIndex === idx;
              const total = bundleTotal(idx);
              return (
                <button
                  key={opt.label}
                  onClick={() => handleOptionChange(idx)}
                  type="button"
                  style={{
                    background: isSelected ? 'var(--primary)' : '#F1F5F9',
                    color: isSelected ? '#FFFFFF' : 'var(--text-main)',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '0.4rem 0.7rem',
                    fontSize: '0.76rem',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'left',
                    lineHeight: 1.35,
                  }}
                >
                  <div>{opt.label}{opt.discountPercent ? ` −${opt.discountPercent}%` : ''}</div>
                  {opt.quantity > 1 && (
                    <div style={{ fontSize: '0.7rem', opacity: 0.85, fontWeight: isSelected ? 600 : 400, marginTop: '1px' }}>
                      GH₵{total} total
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Features */}
      <div style={{
        background: 'rgba(248, 250, 252, 0.8)',
        borderRadius: '10px',
        padding: '0.75rem 1rem',
        marginBottom: '1.25rem',
        border: '1px solid #E2E8F0'
      }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          {product.features.map((feat, i) => (
            <li key={i} style={{ fontSize: '0.79rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 800 }}>✓</span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Price calculation + quantity counter */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1.1rem',
        paddingTop: '0.75rem',
        borderTop: '1px dashed #CBD5E1',
      }}>
        <div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '1px' }}>
            {selectedOption?.discountPercent ? `Total (after ${selectedOption.discountPercent}% off)` : 'Total Price'}
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>
            GH₵{calculateSubtotal()}
          </div>
          {savingsAmount() && (
            <div style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700, marginTop: '2px' }}>
              You save GH₵{savingsAmount()} 🎉
            </div>
          )}
        </div>

        <div className="counter-box">
          <button
            type="button"
            className="counter-btn"
            onClick={handleDecrement}
            disabled={quantity <= product.minQuantity}
            title="Decrease quantity"
          >
            −
          </button>
          <span className="counter-val">{quantity}</span>
          <button
            type="button"
            className="counter-btn"
            onClick={handleIncrement}
            title="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
        <button
          type="button"
          onClick={handleAddToCart}
          className="btn btn-secondary"
          style={{
            background: addedAnimation ? '#ECFDF5' : '#FFFFFF',
            borderColor: addedAnimation ? '#10B981' : '#CBD5E1',
            color: addedAnimation ? '#10B981' : 'var(--primary)',
            fontWeight: 700,
            transition: 'all 0.2s ease',
          }}
        >
          {addedAnimation ? '✓ Added!' : '🛒 Add to Cart'}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="btn btn-gold"
        >
          ⚡ Fast Order
        </button>
      </div>
    </div>
  );
};
