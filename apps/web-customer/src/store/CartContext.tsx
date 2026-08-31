'use client';

// src/store/CartContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem, UserAddress } from '@/types';
import { REFERRAL_CODE_DEFAULT, REFERRAL_DISCOUNT_PERCENT } from '@/lib/constants';

type CartContextType = {
  items: CartItem[];
  addItem: (product: Product, quantity?: number, selectedOption?: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  /** Always 'pickup' — this is a pickup-only business */
  deliveryType: 'pickup';
  deliveryFee: number;
  appliedReferralCode: string | null;
  applyReferralCode: (code: string) => { success: boolean; message: string };
  removeReferralCode: () => void;
  discount: number;
  totalAmount: number;
  selectedAddress: UserAddress | null;
  setSelectedAddress: (addr: UserAddress | null) => void;
  specialInstructions: string;
  setSpecialInstructions: (note: string) => void;
  preferredTime: string;
  setPreferredTime: (time: string) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedReferralCode, setAppliedReferralCode] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [preferredTime, setPreferredTime] = useState<string>('Ready in ~15 - 20 mins');

  // Load initial cart from localStorage
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('actual_man_cart');
      if (storedCart) {
        setItems(JSON.parse(storedCart));
      } else {
        setItems([]);
      }
    } catch (e) {
      setItems([]);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('actual_man_cart', JSON.stringify(items));
    } catch (e) {
      // Ignore
    }
  }, [items]);

  const addItem = (product: Product, quantity = 1, selectedOption?: string) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && i.selectedOption === selectedOption
      );
      if (existing) {
        const newQty = existing.quantity + quantity;
        return prev.map((i) =>
          i === existing
            ? { ...i, quantity: newQty, subtotal: Number((newQty * product.price).toFixed(2)) }
            : i
        );
      }
      return [
        ...prev,
        {
          product,
          quantity,
          selectedOption,
          subtotal: Number((quantity * product.price).toFixed(2)),
        },
      ];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity, subtotal: Number((quantity * i.product.price).toFixed(2)) }
          : i
      )
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const subtotal = Number(items.reduce((acc, curr) => acc + curr.subtotal, 0).toFixed(2));

  // Pickup-only — delivery fee is always zero
  const deliveryFee = 0;
  const discount = 0;
  const totalAmount = Number(subtotal.toFixed(2));

  const applyReferralCode = (_code: string) => {
    return {
      success: false,
      message: 'Promotions are currently not active.',
    };
  };

  const removeReferralCode = () => {
    setAppliedReferralCode(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        deliveryType: 'pickup',
        deliveryFee,
        appliedReferralCode,
        applyReferralCode,
        removeReferralCode,
        discount,
        totalAmount,
        selectedAddress,
        setSelectedAddress,
        specialInstructions,
        setSpecialInstructions,
        preferredTime,
        setPreferredTime,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
