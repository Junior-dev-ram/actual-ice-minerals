// src/lib/constants.ts
import { Product } from '@/types';

export const COMPANY_INFO = {
  name: 'Actual Ice Mineral Company',
  brandName: 'Actual Man Water',
  tagline: 'Pure, Refreshing & Mineral-Rich Water',
  location: 'Kwesimintsim Highways, Takoradi, Western Region, Ghana',
  phone: '+233 24 492 7765',
  altPhone: '0244927765',
  email: 'actualice3322@gmail.com',
  owner: 'Actual Man',
  workingHours: 'Mon - Sat: 6:00 AM - 7:00 PM | Sun: 8:00 AM - 4:00 PM',
};

export const PRODUCTS: Product[] = [
  {
    id: 'sachet-water-bag',
    name: 'Sachet Water (Bag of 30)',
    tagline: 'Pure, ultra-filtered & hygienically sealed',
    description: 'Each bag contains 30 individually sealed 500ml sachets of pure mineral-enriched water. GH₵6.00 per bag (30 sachets).',
    price: 6.00,
    priceFormatted: 'GH₵6.00',
    pricePerUnit: 'GH₵0.20 / sachet',
    unit: 'bag (30 sachets)',
    minQuantity: 1,
    increment: 1,
    category: 'sachet',
    image: '/images/sachet.jpg',
    features: [
      '30 sachets per standard bag (500ml each)',
      'Multi-stage filtration & UV sterilized',
      'Tamper-proof, food-grade sealed packaging',
      'FDA Ghana certified quality standards'
    ],
    options: [
      { label: 'Single Bag (30 sachets)', quantity: 1, discountPercent: 0 },
      { label: 'Pack of 5 Bags (150 sachets)', quantity: 5, discountPercent: 2 },
      { label: 'Bundle of 10 Bags (300 sachets)', quantity: 10, discountPercent: 5 },
      { label: 'Wholesale Bundle (20+ Bags)', quantity: 20, discountPercent: 8 }
    ]
  },
  {
    id: 'dispenser-refill',
    name: 'Dispenser Bottle Refill (5-Gallon)',
    tagline: 'Eco-friendly refills for office & home coolers',
    description: 'Full 18.9L mineral water refill for standard 5-gallon dispenser bottles, with sanitisation and cap seal included. GH₵5.00 per refill.',
    price: 5.00,
    priceFormatted: 'GH₵5.00',
    pricePerUnit: 'GH₵0.26 / litre',
    unit: '5-gallon bottle fill',
    minQuantity: 1,
    increment: 1,
    category: 'dispenser',
    image: '/images/dispenser.jpg',
    features: [
      'Full 18.9L (5-Gallon) mineral-rich refill',
      'Bottle washing & cap seal included',
      'Compatible with all standard top-load & bottom-load dispensers',
      'Doorstep bottle exchange service available'
    ],
    options: [
      { label: '1 Bottle Refill', quantity: 1, discountPercent: 0 },
      { label: '3 Bottles Refill', quantity: 3, discountPercent: 3 },
      { label: '5 Bottles (Office Pack)', quantity: 5, discountPercent: 6 },
      { label: '10+ Bottles (Commercial Pack)', quantity: 10, discountPercent: 10 }
    ]
  }
];

export const DELIVERY_FEES = {
  takoradiCentral: 2.00, // GHS
  kwesimintsim: 1.50, // Local depot neighborhood discount
  sekondiEffia: 3.00,
  otherAreas: 4.00,
  pickup: 0.00,
  freeDeliveryThreshold: 50.00, // Free delivery for orders over 50 GHS
};

export const REFERRAL_CODE_DEFAULT = 'ACTUAL20';
export const REFERRAL_DISCOUNT_PERCENT = 10; // 10% discount for first order

export const COLORS = {
  primary: '#0A3D62', // Deep Ocean Blue
  primaryLight: '#1B6CA8',
  accent: '#D4AF37', // Ghanaian Warm Gold
  accentHover: '#B8972E',
  success: '#10B981',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  cardBg: 'rgba(255, 255, 255, 0.92)',
  textMain: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
};
