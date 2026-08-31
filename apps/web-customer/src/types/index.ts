// src/types/index.ts

export type Product = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number; // base price in GHS per unit (bag / refill)
  priceFormatted: string; // e.g. "GH₵1.80"
  pricePerUnit?: string;  // e.g. "GH₵0.06 / sachet"
  unit: string;
  minQuantity: number;
  increment: number;
  category: 'sachet' | 'dispenser';
  image: string;
  features: string[];
  options?: {
    label: string;
    quantity: number;
    discountPercent?: number;
  }[];
};

export type CartItem = {
  product: Product;
  quantity: number;
  selectedOption?: string;
  subtotal: number;
};

export type UserAddress = {
  id: string;
  label: string;
  street: string;
  landmark?: string;
  area: 'Takoradi' | 'Kwesimintsim' | 'Sekondi' | 'Effia' | 'Other';
  isDefault?: boolean;
};

export type UserRole = 'customer' | 'admin' | 'staff' | 'driver';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  location?: string;
  token?: string;
  avatar?: string;           // base64 data URL chosen by the customer
  addresses: UserAddress[];
  loyaltyPoints: number;
  referralCode: string;
  referralEarnings: number;
  role: UserRole;
  permissions?: string[];
  status?: 'active' | 'deactivated' | 'locked';
};

export type OrderStatus =
  | 'pending'           // Order placed, payment pending
  | 'paid'              // Payment confirmed
  | 'preparing'         // Staff is packing/preparing order at depot
  | 'ready_for_pickup'  // Order is packed & ready for customer collection
  | 'completed'         // Customer has collected order
  | 'cancelled';

export type PaymentMethod = 'online_momo' | 'online_card' | 'pod_cash' | 'pod_momo';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export type Order = {
  id: string;
  trackingNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number; // 0 for pickup
  discount: number;
  totalAmount: number;
  deliveryType?: 'pickup';
  pickupLocation: string;
  specialInstructions?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  readyAt?: string;
  completedAt?: string;
  estimatedReadyTime?: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'system';
  date: string;
  read: boolean;
  link?: string;
};
