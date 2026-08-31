'use client';

// src/store/OrderContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, OrderStatus, NotificationItem, PaymentMethod } from '@/types';
import { useAuth } from '@/store/AuthContext';
import { useCart } from '@/store/CartContext';

const PICKUP_LOCATION = 'Kwesimintsim Highways (Opp. Risen Christ Church), Takoradi';

type OrderContextType = {
  orders: Order[];
  activeOrder: Order | null;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  initiatePaystackOrder: (options: {
    paymentChannel: 'momo' | 'bank' | 'card' | 'pod_cash';
    momoNetwork?: 'MTN' | 'Telecel' | 'AirtelTigo';
    momoNumber?: string;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
  }) => Promise<{
    success: boolean;
    order: any;
    authorizationUrl?: string;
    paymentReference?: string;
    isPod?: boolean;
    error?: string;
  }>;
  placeOrder: (options: {
    paymentMethod: PaymentMethod;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
  }) => Promise<Order>;
  reorder: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  getOrderById: (orderId: string) => Order | undefined;
  setActiveOrderId: (orderId: string) => void;
};

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const { user, updateProfile } = useAuth();
  const {
    items,
    subtotal,
    deliveryFee,
    discount,
    totalAmount,
    specialInstructions,
    preferredTime,
    clearCart,
    addItem,
  } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrderId, setActiveOrderIdState] = useState<string>('');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('actual_man_orders');
      setOrders(stored ? JSON.parse(stored) : []);
      const storedNotifs = localStorage.getItem('actual_man_notifs');
      setNotifications(storedNotifs ? JSON.parse(storedNotifs) : []);
    } catch (e) {
      setOrders([]);
      setNotifications([]);
    }
  }, []);

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    try {
      localStorage.setItem('actual_man_orders', JSON.stringify(newOrders));
    } catch (e) {
      // Ignore
    }
  };

  const saveNotifications = (newNotifs: NotificationItem[]) => {
    setNotifications(newNotifs);
    try {
      localStorage.setItem('actual_man_notifs', JSON.stringify(newNotifs));
    } catch (e) {
      // Ignore
    }
  };

  // ─── Paystack Flow ────────────────────────────────────────────────────────
  const initiatePaystackOrder = async ({
    paymentChannel,
    momoNetwork,
    momoNumber,
    notes,
    customerName,
    customerPhone,
    customerEmail,
  }: {
    paymentChannel: 'momo' | 'bank' | 'card' | 'pod_cash';
    momoNetwork?: 'MTN' | 'Telecel' | 'AirtelTigo';
    momoNumber?: string;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
  }) => {
    const finalCustomerName = customerName || user?.name || 'Valued Customer';
    const finalCustomerPhone = customerPhone || user?.phone || '0244927765';
    const finalCustomerEmail = customerEmail || user?.email;

    try {
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
        },
        body: JSON.stringify({
          customerName: finalCustomerName,
          customerPhone: finalCustomerPhone,
          customerEmail: finalCustomerEmail,
          items: items.map((i) => ({
            productId: i.product.id,
            productName: i.product.name,
            category: i.product.category,
            unitPrice: i.product.price,
            quantity: i.quantity,
            subtotal: i.subtotal,
            selectedOption: i.selectedOption,
          })),
          subtotal,
          deliveryFee: 0,
          discount,
          totalAmount,
          deliveryType: 'pickup',
          pickupLocation: PICKUP_LOCATION,
          preferredTime: preferredTime || 'ASAP',
          specialInstructions: notes || specialInstructions,
          paymentChannel,
          momoNetwork,
          momoNumber,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        return { success: false, order: null, error: data.error || 'Failed to initialize payment' };
      }

      // Build local order record
      const clientOrder: Order = {
        id: data.order.id,
        trackingNumber: data.order.trackingNumber,
        customerName: finalCustomerName,
        customerPhone: finalCustomerPhone,
        customerEmail: finalCustomerEmail,
        items: [...items],
        subtotal,
        deliveryFee: 0,
        discount,
        totalAmount,
        deliveryType: 'pickup',
        pickupLocation: PICKUP_LOCATION,
        specialInstructions: notes || specialInstructions,
        paymentMethod: paymentChannel === 'pod_cash' ? 'pod_cash' : (`paystack_${paymentChannel}` as any),
        paymentStatus: 'pending',
        status: 'pending',
        createdAt: new Date().toISOString(),
        estimatedReadyTime: 'Ready in ~15–20 mins',
      };

      saveOrders([clientOrder, ...orders.filter((o) => o.id !== clientOrder.id)]);
      setActiveOrderIdState(data.order.id);

      // Reward loyalty points
      if (user) {
        updateProfile({ loyaltyPoints: (user.loyaltyPoints || 0) + Math.floor(totalAmount) });
      }

      clearCart();

      return {
        success: true,
        order: data.order,
        authorizationUrl: data.authorizationUrl,
        paymentReference: data.paymentReference,
        isPod: data.isPod,
      };
    } catch (err: any) {
      return { success: false, order: null, error: err.message || 'Payment service error' };
    }
  };

  // ─── Legacy / direct placeOrder flow ──────────────────────────────────────
  const placeOrder = async ({
    paymentMethod,
    notes,
    customerName,
    customerPhone,
    customerEmail,
  }: {
    paymentMethod: PaymentMethod;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
  }): Promise<Order> => {
    const finalCustomerName = customerName || user?.name || 'Valued Customer';
    const finalCustomerPhone = customerPhone || user?.phone || '0244927765';
    const finalCustomerEmail = customerEmail || user?.email;

    let serverOrderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    let serverTrackingNumber = `TRK-AIM-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
        },
        body: JSON.stringify({
          customerName: finalCustomerName,
          customerPhone: finalCustomerPhone,
          customerEmail: finalCustomerEmail,
          items: items.map((i) => ({
            productId: i.product.id,
            productName: i.product.name,
            category: i.product.category,
            unitPrice: i.product.price,
            quantity: i.quantity,
            subtotal: i.subtotal,
            selectedOption: i.selectedOption,
          })),
          subtotal,
          deliveryFee: 0,
          discount,
          totalAmount,
          deliveryType: 'pickup',
          pickupLocation: PICKUP_LOCATION,
          preferredTime: preferredTime || 'ASAP',
          specialInstructions: notes || specialInstructions,
          paymentMethod,
        }),
      });

      const data = await response.json();
      if (data.success && data.order) {
        serverOrderId = data.order.id;
        serverTrackingNumber = data.order.trackingNumber;
      }
    } catch (err) {
      console.warn('Backend order sync failed — using client-side record:', err);
    }

    const newOrder: Order = {
      id: serverOrderId,
      trackingNumber: serverTrackingNumber,
      customerName: finalCustomerName,
      customerPhone: finalCustomerPhone,
      customerEmail: finalCustomerEmail,
      items: [...items],
      subtotal,
      deliveryFee: 0,
      discount,
      totalAmount,
      deliveryType: 'pickup',
      pickupLocation: PICKUP_LOCATION,
      specialInstructions: notes || specialInstructions,
      paymentMethod,
      paymentStatus:
        paymentMethod.startsWith('online') || paymentMethod.startsWith('paystack') ? 'paid' : 'pending',
      status:
        paymentMethod.startsWith('online') || paymentMethod.startsWith('paystack') ? 'paid' : 'pending',
      createdAt: new Date().toISOString(),
      estimatedReadyTime: 'Ready in ~15–20 mins',
    };

    saveOrders([newOrder, ...orders]);
    setActiveOrderIdState(serverOrderId);

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: `💧 Order #${serverOrderId} Confirmed!`,
      message: `Your order for GH₵ ${totalAmount.toFixed(2)} is being prepared at the Kwesimintsim plant.`,
      type: 'order',
      date: 'Just now',
      read: false,
      link: `/tracking?id=${serverOrderId}`,
    };
    saveNotifications([newNotif, ...notifications]);

    if (user) {
      updateProfile({ loyaltyPoints: (user.loyaltyPoints || 0) + Math.floor(totalAmount) });
    }

    clearCart();
    return newOrder;
  };

  const reorder = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;
    targetOrder.items.forEach((item) => addItem(item.product, item.quantity));
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    saveOrders(orders.map((o) => (o.id === orderId ? { ...o, status } : o)));

    try {
      if (user?.token) {
        await fetch(`/api/admin/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ status }),
        });
      }
    } catch (e) {
      console.warn('Failed to sync status update to server:', e);
    }
  };

  const markNotificationAsRead = (id: string) => {
    saveNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    saveNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const getOrderById = (id: string) => orders.find((o) => o.id === id);
  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0] || null;
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeOrder,
        notifications,
        unreadNotificationCount,
        initiatePaystackOrder,
        placeOrder,
        reorder,
        updateOrderStatus,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        getOrderById,
        setActiveOrderId: setActiveOrderIdState,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used within OrderProvider');
  return ctx;
};
