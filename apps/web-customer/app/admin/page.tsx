'use client';

// app/admin/page.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useOrder } from '@/store/OrderContext';
import { useAuth } from '@/store/AuthContext';
import { OrderStatus } from '@/types';
import { AdminNotificationBell } from '@/components/Admin/AdminNotificationBell';
import { AdminFinanceView } from '@/components/Admin/AdminFinanceView';
import { AdminInventoryView } from '@/components/Admin/AdminInventoryView';
import { AdminAIAssistant } from '@/components/Admin/AdminAIAssistant';

type StaffMember = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'staff';
  permissions: string[];
  status: 'active' | 'deactivated';
  createdAt: string;
};

type AuthAuditLog = {
  id: string;
  userId: string | null;
  email: string;
  eventType: string;
  ipAddress: string;
  details: string;
  timestamp: string;
};

export default function AdminPage() {
  const { orders, updateOrderStatus } = useOrder();
  const { user, isStaff, isAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<'dispatch' | 'finance' | 'inventory' | 'ai' | 'staff' | 'logs' | 'pricing'>('dispatch');

  // Pricing State
  const [sachetPrice, setSachetPrice] = useState(1.80);
  const [refillPrice, setRefillPrice] = useState(0.95);
  const [priceUpdatedMsg, setPriceUpdatedMsg] = useState(false);

  // Staff Management State
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'staff' | 'admin'>('staff');
  const [staffMsg, setStaffMsg] = useState('');
  const [staffError, setStaffError] = useState('');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuthAuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Live Orders & Customer Search Filter State
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'pending' | 'preparing' | 'ready_for_pickup' | 'completed' | 'paid' | 'unpaid'>('all');

  // Strict Authorization Guard - Only Admin & Staff allowed
  // useEffect moved above guard for proper Hook order
  useEffect(() => {
    // Ensure we have a valid user before fetching protected data
    if (!user) return;
    if (activeTab === 'staff' && (isAdmin || user.role === 'staff')) {
      fetchStaff();
    }
    if (activeTab === 'logs' && isAdmin) {
      fetchLogs();
    }
  }, [activeTab, user, isAdmin]);
  if (!user || (!isAdmin && user.role !== 'staff')) {
    return (
      <div className="container" style={{ padding: '5rem 1.25rem', textAlign: 'center', maxWidth: '520px' }}>
        <div className="glass-card" style={{ padding: '3rem 2rem' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#EF4444',
            fontSize: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            border: '2px solid #FCA5A5'
          }}>
            🔒
          </div>
          <span className="badge" style={{ background: '#FEE2E2', color: '#B91C1C', marginBottom: '0.75rem' }}>
            Restricted Access
          </span>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
            Staff & Administrator Portal Only
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '2rem', lineHeight: 1.5 }}>
            This operations center is restricted to Actual Ice Mineral Company staff and administrators. Customers cannot access internal dispatch and financial records.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Link href="/auth/signin" className="btn btn-gold btn-sm" style={{ textDecoration: 'none', fontWeight: 700 }}>
              Staff Sign In
            </Link>
            <Link href="/dashboard" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
              Customer Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fetchStaff = async () => {
    if (!isAdmin) return;
    setLoadingStaff(true);
    try {
      const res = await fetch('/api/admin/staff', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStaffList(data.staff);
      }
    } catch (e) {
      console.warn('Failed to fetch staff');
    } finally {
      setLoadingStaff(false);
    }
  };

  const fetchLogs = async () => {
    if (!isAdmin) return;
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/admin/audit-logs', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.success) {
        setAuditLogs(data.logs);
      }
    } catch (e) {
      console.warn('Failed to fetch audit logs');
    } finally {
      setLoadingLogs(false);
    }
  };

  // useEffect moved above guard

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffMsg('');
    setStaffError('');

    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          name: newStaffName,
          email: newStaffEmail,
          phone: newStaffPhone,
          password: newStaffPassword,
          role: newStaffRole,
          permissions: newStaffRole === 'admin'
            ? ['manage_orders', 'manage_staff', 'adjust_pricing', 'view_metrics', 'view_logs']
            : ['manage_orders', 'view_metrics'],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStaffMsg(`✓ Created ${newStaffRole} account for ${newStaffName}`);
        setNewStaffName('');
        setNewStaffEmail('');
        setNewStaffPhone('');
        setNewStaffPassword('');
        fetchStaff();
      } else {
        setStaffError(data.error || 'Failed to create staff account');
      }
    } catch (e: any) {
      setStaffError('Network error creating staff account');
    }
  };

  const handleToggleStaffStatus = async (staffId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      const res = await fetch(`/api/admin/staff/${staffId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchStaff();
      }
    } catch (e) {
      console.warn('Failed to update staff status');
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalBags = orders.reduce((sum, o) => {
    const sachetItems = o.items.filter((i) => i.product.category === 'sachet');
    return sum + sachetItems.reduce((acc, curr) => acc + curr.quantity, 0);
  }, 0);
  const totalRefills = orders.reduce((sum, o) => {
    const dispenserItems = o.items.filter((i) => i.product.category === 'dispenser');
    return sum + dispenserItems.reduce((acc, curr) => acc + curr.quantity, 0);
  }, 0);

  const handleUpdatePrices = (e: React.FormEvent) => {
    e.preventDefault();
    setPriceUpdatedMsg(true);
    setTimeout(() => setPriceUpdatedMsg(false), 2500);
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 5rem' }}>
      
      {/* Top Header & Role Indicator + Notification Bell */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
            <span className="badge badge-gold">
              🛡️ Kwesimintsim Operations Portal
            </span>
            <span style={{
              background: isAdmin ? 'linear-gradient(135deg, #0A3D62 0%, #D4AF37 100%)' : '#3B82F6',
              color: '#FFFFFF',
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: 800,
              textTransform: 'uppercase',
            }}>
              Logged in as: {user.role.toUpperCase()} ({user.name})
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', margin: 0 }}>
            Dispatch & Plant Operations
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Live incoming customer orders, fulfillment controls, and staff permissions
          </p>
        </div>

        {/* Action Toolbar with AdminNotificationBell */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AdminNotificationBell />

          <button
            onClick={() => window.print()}
            className="btn btn-secondary btn-sm"
          >
            🖨️ Print Operations Slip
          </button>
          <button
            onClick={logout}
            className="btn btn-secondary btn-sm"
            style={{ color: '#EF4444' }}
          >
            🚪 Sign Out
          </button>
        </div>
      </div>

      {/* Portal Tabs Bar */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '2px solid #E2E8F0',
        paddingBottom: '0.5rem',
        marginBottom: '2rem',
        overflowX: 'auto',
      }}>
        <button
          onClick={() => setActiveTab('dispatch')}
          style={{
            background: activeTab === 'dispatch' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'dispatch' ? '#FFFFFF' : '#475569',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          📦 Dispatch & Live Orders ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('finance')}
          style={{
            background: activeTab === 'finance' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'finance' ? '#FFFFFF' : '#475569',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          💰 Plant Finance & P&L
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          style={{
            background: activeTab === 'inventory' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'inventory' ? '#FFFFFF' : '#475569',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          🏭 Factory Inventory
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          style={{
            background: activeTab === 'ai' ? 'linear-gradient(135deg, #0A3D62 0%, #D4AF37 100%)' : 'rgba(212, 175, 55, 0.12)',
            color: activeTab === 'ai' ? '#FFFFFF' : '#B45309',
            border: activeTab === 'ai' ? 'none' : '1px solid #FDE68A',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontWeight: 800,
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <span>✨ Actual Ice Assistance</span>
        </button>

        {isAdmin && (
          <button
            onClick={() => setActiveTab('staff')}
            style={{
              background: activeTab === 'staff' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'staff' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '0.6rem 1.25rem',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            👥 Staff Accounts
          </button>
        )}

        {isAdmin && (
          <button
            onClick={() => setActiveTab('logs')}
            style={{
              background: activeTab === 'logs' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'logs' ? '#FFFFFF' : '#475569',
              border: 'none',
              borderRadius: '8px',
              padding: '0.6rem 1.25rem',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            🔒 Security Logs
          </button>
        )}

        <button
          onClick={() => setActiveTab('pricing')}
          style={{
            background: activeTab === 'pricing' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'pricing' ? '#FFFFFF' : '#475569',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          ⚙️ Factory Rates
        </button>
      </div>

      {/* TAB 1: DISPATCH & LIVE ORDERS */}
      {activeTab === 'dispatch' && (
        <div>
          {/* Daily Operations Summary Card */}
          <div className="glass-card" style={{
            padding: '1.75rem',
            marginBottom: '2rem',
            background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95) 0%, rgba(241, 245, 249, 0.9) 100%)',
            border: '1px solid #E2E8F0',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="badge badge-gold" style={{ marginBottom: '0.35rem' }}>
                  ☀️ Kwesimintsim Daily Operations Overview
                </span>
                <h3 style={{ fontSize: '1.35rem', color: 'var(--primary)', margin: 0 }}>
                  Today’s Plant & Depot Production Summary
                </h3>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600 }}>
                📅 {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Active Inbound Orders</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.2rem' }}>
                  {orders.length}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.15rem' }}>Live order stream active</div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Ready for Pickup</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284C7', marginTop: '0.2rem' }}>
                  {orders.filter((o) => o.status === 'ready_for_pickup').length}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.15rem' }}>Awaiting customer collection</div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Completed Today</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>
                  {orders.filter((o) => o.status === 'completed').length}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#059669', marginTop: '0.15rem' }}>Fully fulfilled & collected</div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Collected Revenue</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#D4AF37', marginTop: '0.2rem' }}>
                  GH₵ {totalRevenue.toFixed(2)}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.15rem' }}>Across all payment methods</div>
              </div>
            </div>
          </div>

          {/* KPI Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem',
          }}>
            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Total Sales Revenue</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.2rem' }}>
                GH₵ {totalRevenue.toFixed(2)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: '0.2rem' }}>● {orders.length} orders logged</div>
            </div>

            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Sachet Bags Dispatched</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', marginTop: '0.2rem' }}>
                {totalBags} Bags
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem' }}>({totalBags * 30} sachets)</div>
            </div>

            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #10B981' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Dispenser 5G Refills</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10B981', marginTop: '0.2rem' }}>
                {totalRefills} Refills
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem' }}>({(totalRefills * 18.9).toFixed(0)} Liters)</div>
            </div>

            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #3B82F6' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Depot Dispatch Bays</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#3B82F6', marginTop: '0.2rem' }}>
                3 Bays Active
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.2rem' }}>Kwesimintsim Main Highway</div>
            </div>
          </div>

          {/* Orders Stream & Live Customer Search */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)', margin: 0 }}>
                  📦 Live Customer Order Stream
                </h3>
                <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  Showing {orders.filter((order) => {
                    const q = orderSearchQuery.toLowerCase().trim();
                    const matchesQuery = !q ||
                      order.customerName?.toLowerCase().includes(q) ||
                      order.customerPhone?.includes(q) ||
                      order.id?.toLowerCase().includes(q) ||
                      order.trackingNumber?.toLowerCase().includes(q);

                    let matchesStatus = true;
                    if (orderStatusFilter === 'pending') matchesStatus = order.status === 'pending';
                    else if (orderStatusFilter === 'preparing') matchesStatus = order.status === 'preparing';
                    else if (orderStatusFilter === 'ready_for_pickup') matchesStatus = order.status === 'ready_for_pickup';
                    else if (orderStatusFilter === 'completed') matchesStatus = order.status === 'completed';
                    else if (orderStatusFilter === 'paid') matchesStatus = order.paymentStatus === 'paid';
                    else if (orderStatusFilter === 'unpaid') matchesStatus = order.paymentStatus !== 'paid';

                    return matchesQuery && matchesStatus;
                  }).length} of {orders.length} orders
                </span>
              </div>

              {/* Customer Search Box */}
              <div style={{ display: 'flex', gap: '0.5rem', flex: '1', maxWidth: '380px' }}>
                <input
                  type="text"
                  placeholder="🔍 Search customer name, phone, order #..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}
                />
                {orderSearchQuery && (
                  <button
                    onClick={() => setOrderSearchQuery('')}
                    style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '6px', padding: '0.5rem 0.75rem', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {[
                { id: 'all', label: 'All Orders' },
                { id: 'pending', label: 'Pending' },
                { id: 'preparing', label: 'Preparing' },
                { id: 'ready_for_pickup', label: 'Ready for Pickup' },
                { id: 'completed', label: 'Picked Up' },
                { id: 'paid', label: '💳 Paid' },
                { id: 'unpaid', label: '⏳ Payment Pending' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setOrderStatusFilter(f.id as any)}
                  style={{
                    background: orderStatusFilter === f.id ? 'var(--primary)' : '#F1F5F9',
                    color: orderStatusFilter === f.id ? '#FFFFFF' : '#475569',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {orders.filter((order) => {
              const q = orderSearchQuery.toLowerCase().trim();
              const matchesQuery = !q ||
                order.customerName?.toLowerCase().includes(q) ||
                order.customerPhone?.includes(q) ||
                order.id?.toLowerCase().includes(q) ||
                order.trackingNumber?.toLowerCase().includes(q);

              let matchesStatus = true;
              if (orderStatusFilter === 'pending') matchesStatus = order.status === 'pending';
              else if (orderStatusFilter === 'preparing') matchesStatus = order.status === 'preparing';
              else if (orderStatusFilter === 'ready_for_pickup') matchesStatus = order.status === 'ready_for_pickup';
              else if (orderStatusFilter === 'completed') matchesStatus = order.status === 'completed';
              else if (orderStatusFilter === 'paid') matchesStatus = order.paymentStatus === 'paid';
              else if (orderStatusFilter === 'unpaid') matchesStatus = order.paymentStatus !== 'paid';

              return matchesQuery && matchesStatus;
            }).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📭</div>
                <h4>No Matching Orders Found</h4>
                <p style={{ fontSize: '0.88rem' }}>
                  {orderSearchQuery || orderStatusFilter !== 'all' ? 'Try adjusting your customer search term or filter selection.' : 'When customers order sachet bags or dispenser refills, they will appear here live.'}
                </p>
                {(orderSearchQuery || orderStatusFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setOrderSearchQuery('');
                      setOrderStatusFilter('all');
                    }}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '0.75rem' }}
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {orders
                  .filter((order) => {
                    const q = orderSearchQuery.toLowerCase().trim();
                    const matchesQuery = !q ||
                      order.customerName?.toLowerCase().includes(q) ||
                      order.customerPhone?.includes(q) ||
                      order.id?.toLowerCase().includes(q) ||
                      order.trackingNumber?.toLowerCase().includes(q);

                    let matchesStatus = true;
                    if (orderStatusFilter === 'pending') matchesStatus = order.status === 'pending';
                    else if (orderStatusFilter === 'preparing') matchesStatus = order.status === 'preparing';
                    else if (orderStatusFilter === 'ready_for_pickup') matchesStatus = order.status === 'ready_for_pickup';
                    else if (orderStatusFilter === 'completed') matchesStatus = order.status === 'completed';
                    else if (orderStatusFilter === 'paid') matchesStatus = order.paymentStatus === 'paid';
                    else if (orderStatusFilter === 'unpaid') matchesStatus = order.paymentStatus !== 'paid';

                    return matchesQuery && matchesStatus;
                  })
                  .map((order) => (
                  <div
                    key={order.id}
                    style={{
                      background: '#F8FAFC',
                      borderRadius: '12px',
                      padding: '1.25rem',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <div>
                        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>
                          #{order.id}
                        </span>
                        <span style={{ fontSize: '0.82rem', color: '#64748B', marginLeft: '0.5rem' }}>
                          ({order.trackingNumber})
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{
                          background: order.paymentStatus === 'paid' ? '#ECFDF5' : '#FEF3C7',
                          color: order.paymentStatus === 'paid' ? '#047857' : '#92400E',
                          border: order.paymentStatus === 'paid' ? '1px solid #6EE7B7' : '1px solid #FCD34D',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '8px',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                        }}>
                          {order.paymentStatus === 'paid' ? '💳 PAID ✓' : '⏳ PAYMENT PENDING'}
                        </span>
                        <span className="badge badge-blue">
                          {order.paymentMethod?.includes('momo')
                            ? '📱 Mobile Money'
                            : order.paymentMethod?.includes('bank')
                            ? '🏦 Bank Transfer'
                            : order.paymentMethod?.includes('card')
                            ? '💳 Visa/Mastercard'
                            : '💵 Pay at Counter'}
                        </span>
                        <span className="badge badge-success">
                          ● {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.88rem', color: '#1E293B', marginBottom: '0.5rem' }}>
                      👤 <strong>{order.customerName}</strong> ({order.customerPhone}) • 📍 {order.pickupLocation || 'Kwesimintsim Highways, Takoradi'}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.75rem' }}>
                      Items: {order.items.map((i) => `${i.quantity}x ${i.product.name}`).join(' + ')} • Total: <strong>GH₵ {order.totalAmount.toFixed(2)}</strong>
                    </div>

                    <div style={{
                      borderTop: '1px solid #E2E8F0',
                      paddingTop: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                        Update Order Status:
                      </span>

                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        {(['pending', 'paid', 'preparing', 'ready_for_pickup', 'completed'] as OrderStatus[]).map((st) => (
                          <button
                            key={st}
                            onClick={() => updateOrderStatus(order.id, st)}
                            style={{
                              background: order.status === st ? 'var(--primary)' : '#FFFFFF',
                              color: order.status === st ? '#FFFFFF' : '#475569',
                              border: '1px solid #CBD5E1',
                              borderRadius: '6px',
                              padding: '0.3rem 0.6rem',
                              fontSize: '0.75rem',
                              fontWeight: order.status === st ? 700 : 500,
                              cursor: 'pointer',
                            }}
                          >
                            {st === 'pending' ? 'Pending' : st === 'paid' ? 'Paid' : st === 'preparing' ? 'Preparing' : st === 'ready_for_pickup' ? 'Ready for Pickup' : 'Picked Up'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STAFF ACCOUNT MANAGEMENT (Admin Only) */}
      {activeTab === 'staff' && isAdmin && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {/* Create Staff Form */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
              ➕ Create Staff / Dispatch Account
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Authorize depot coordinators and counter staff to access operations.
            </p>

            {staffMsg && (
              <div style={{ background: '#ECFDF5', color: '#047857', padding: '0.75rem', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '1rem', border: '1px solid #6EE7B7' }}>
                {staffMsg}
              </div>
            )}

            {staffError && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.75rem', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '1rem' }}>
                ⚠️ {staffError}
              </div>
            )}

            <form onSubmit={handleCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Staff Name *
                </label>
                <input
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Kofi Mensah"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Login Email *
                </label>
                <input
                  type="email"
                  required
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  className="input-field"
                  placeholder="staff@actualice.gh"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newStaffPhone}
                    onChange={(e) => setNewStaffPhone(e.target.value)}
                    className="input-field"
                    placeholder="024 492 7765"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Account Role
                  </label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as any)}
                    className="input-field"
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Temporary Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  value={newStaffPassword}
                  onChange={(e) => setNewStaffPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ fontWeight: 800, marginTop: '0.5rem' }}>
                Create Staff Account
              </button>
            </form>
          </div>

          {/* Existing Staff List */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '1rem' }}>
              Active Staff & Admins ({staffList.length})
            </h3>

            {loadingStaff ? (
              <p>Loading staff...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {staffList.map((st) => (
                  <div
                    key={st.id}
                    style={{
                      background: '#F8FAFC',
                      padding: '1rem',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {st.name}{' '}
                        <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
                          {st.role.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                        {st.email} • {st.phone}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: st.status === 'active' ? '#10B981' : '#EF4444', fontWeight: 700, marginTop: '2px' }}>
                        ● {st.status.toUpperCase()}
                      </div>
                    </div>

                    {st.email !== user.email && (
                      <button
                        onClick={() => handleToggleStaffStatus(st.id, st.status)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.75rem', color: st.status === 'active' ? '#EF4444' : '#10B981' }}
                      >
                        {st.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY & AUDIT LOGS (Admin Only) */}
      {activeTab === 'logs' && isAdmin && (
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)', margin: 0 }}>
                🛡️ Security & Authentication Audit Logs
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                Real-time security trail of logins, failed attempts, lockouts, and role adjustments
              </p>
            </div>
            <button onClick={fetchLogs} className="btn btn-secondary btn-sm">
              🔄 Refresh Logs
            </button>
          </div>

          {loadingLogs ? (
            <p>Loading audit trail...</p>
          ) : auditLogs.length === 0 ? (
            <p style={{ color: '#64748B' }}>No security events recorded yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #E2E8F0', color: 'var(--primary)' }}>
                    <th style={{ padding: '0.75rem' }}>Event</th>
                    <th style={{ padding: '0.75rem' }}>User / Email</th>
                    <th style={{ padding: '0.75rem' }}>Details</th>
                    <th style={{ padding: '0.75rem' }}>IP Address</th>
                    <th style={{ padding: '0.75rem' }}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => {
                    const isAlert = log.eventType === 'LOGIN_FAILED' || log.eventType === 'ACCOUNT_LOCKED';
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid #F1F5F9', background: isAlert ? '#FEF2F2' : 'transparent' }}>
                        <td style={{ padding: '0.75rem', fontWeight: 700, color: isAlert ? '#B91C1C' : '#047857' }}>
                          {log.eventType}
                        </td>
                        <td style={{ padding: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                          {log.email}
                        </td>
                        <td style={{ padding: '0.75rem', color: '#475569' }}>
                          {log.details}
                        </td>
                        <td style={{ padding: '0.75rem', fontFamily: 'monospace', color: '#64748B' }}>
                          {log.ipAddress}
                        </td>
                        <td style={{ padding: '0.75rem', color: '#64748B', fontSize: '0.8rem' }}>
                          {new Date(log.timestamp).toLocaleTimeString()} ({new Date(log.timestamp).toLocaleDateString()})
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FACTORY RATES & PRICING */}
      {activeTab === 'pricing' && (
        <div className="glass-card" style={{ padding: '2rem', maxWidth: '520px' }}>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
            ⚙️ Manage Factory Rates
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Update wholesale and retail rate multipliers across the customer storefront and cart.
          </p>

          <form onSubmit={handleUpdatePrices}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Sachet Bag Rate (GH₵ per 30-sachet bag)
              </label>
              <input
                type="number"
                step="0.05"
                value={isNaN(sachetPrice) ? '' : sachetPrice}
                onChange={(e) => setSachetPrice(parseFloat(e.target.value) || 0)}
                className="input-field"
              />
              <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                Current base: 6¢ (0.06 GHS) / sachet = GH₵ 1.80 / bag
              </span>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Dispenser 5G Refill Rate (GH₵ per fill)
              </label>
              <input
                type="number"
                step="0.05"
                value={isNaN(refillPrice) ? '' : refillPrice}
                onChange={(e) => setRefillPrice(parseFloat(e.target.value) || 0)}
                className="input-field"
              />
              <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                Current base: 5¢ (0.05 GHS) / liter ≈ GH₵ 0.95 / 5-Gallon
              </span>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', fontWeight: 800 }}>
              Save Price Adjustments
            </button>

            {priceUpdatedMsg && (
              <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 700, textAlign: 'center', marginTop: '0.75rem' }}>
                ✓ Rates updated across storefront and checkout engine!
              </p>
            )}
          </form>
        </div>
      )}
      {/* TAB 5: FINANCE & P&L */}
      {activeTab === 'finance' && (
        <AdminFinanceView token={user.token || ''} isAdmin={isAdmin} />
      )}

      {/* TAB 6: INVENTORY & DEPOT STOCK */}
      {activeTab === 'inventory' && (
        <AdminInventoryView token={user.token || ''} isAdmin={isAdmin} />
      )}

      {/* TAB 7: DAD'S AI OPERATIONS & BI STUDIO */}
      {activeTab === 'ai' && (
        <AdminAIAssistant token={user.token || ''} userName={user.name} />
      )}

    </div>
  );
}
