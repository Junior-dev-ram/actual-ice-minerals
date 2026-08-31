'use client';

import React, { useState, useEffect } from 'react';

type InventoryItem = {
  id: string;
  productId: string;
  name: string;
  sku: string;
  category: string;
  stockFull: number;
  stockEmpty: number;
  reorderThreshold: number;
  unitCost: number;
  sellingPrice: number;
  unit: string;
  location?: string;
  lastRestockedAt?: string;
  updatedAt: string;
};

type InventoryMetrics = {
  totalItems: number;
  totalUnitsOnHand: number;
  totalStockValue: number;
  lowStockAlertCount: number;
};

interface AdminInventoryViewProps {
  token: string;
  isAdmin: boolean;
}

export const AdminInventoryView: React.FC<AdminInventoryViewProps> = ({ token, isAdmin }) => {
  const [loading, setLoading] = useState(true);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [metrics, setMetrics] = useState<InventoryMetrics | null>(null);

  // Modals State
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState('');
  const [notesOrReason, setNotesOrReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inventory', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setInventory(data.inventory || []);
        setMetrics(data.metrics || null);
        if (data.inventory?.length && !selectedProduct) {
          setSelectedProduct(data.inventory[0].productId);
        }
      }
    } catch (err) {
      console.error('Failed to load inventory data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [token]);

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setActionMsg('');

    if (!selectedProduct || !quantity || Number(quantity) <= 0) {
      setErrorMsg('Please select a product and enter a positive quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'restock',
          productId: selectedProduct,
          quantity: parseInt(quantity, 10),
          notes: notesOrReason,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMsg(`✓ ${data.message}`);
        setQuantity('');
        setNotesOrReason('');
        setShowRestockModal(false);
        fetchInventory();
      } else {
        setErrorMsg(data.error || 'Failed to restock inventory');
      }
    } catch (err) {
      setErrorMsg('Network error while restocking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDamageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setActionMsg('');

    if (!selectedProduct || !quantity || Number(quantity) <= 0) {
      setErrorMsg('Please select a product and enter a valid quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'adjust_damage',
          productId: selectedProduct,
          quantity: parseInt(quantity, 10),
          reason: notesOrReason,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMsg(`✓ ${data.message}`);
        setQuantity('');
        setNotesOrReason('');
        setShowDamageModal(false);
        fetchInventory();
      } else {
        setErrorMsg(data.error || 'Failed to record damage');
      }
    } catch (err) {
      setErrorMsg('Network error while recording damage.');
    } finally {
      setSubmitting(false);
    }
  };

  const exportInventoryToCSV = () => {
    if (!inventory.length) return;
    const headers = ['SKU', 'Product Name', 'Category', 'Stock Full', 'Empty Stock', 'Reorder Level', 'Unit Cost (GHS)', 'Selling Price (GHS)', 'Location', 'Last Restocked'];
    const rows = inventory.map((i) => [
      i.sku,
      `"${i.name.replace(/"/g, '""')}"`,
      i.category,
      i.stockFull,
      i.stockEmpty,
      i.reorderThreshold,
      i.unitCost.toFixed(2),
      i.sellingPrice.toFixed(2),
      `"${(i.location || '').replace(/"/g, '""')}"`,
      i.lastRestockedAt ? new Date(i.lastRestockedAt).toLocaleDateString() : 'N/A',
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Actual_Ice_Inventory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏳</div>
        Connecting to depot warehouse stock monitoring...
      </div>
    );
  }

  const m = metrics || {
    totalItems: inventory.length,
    totalUnitsOnHand: inventory.reduce((sum, i) => sum + i.stockFull, 0),
    totalStockValue: inventory.reduce((sum, i) => sum + i.stockFull * i.unitCost, 0),
    lowStockAlertCount: inventory.filter((i) => i.stockFull <= i.reorderThreshold).length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--primary)', margin: 0 }}>
            📦 Factory Inventory & Stock Monitoring
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
            Live depot stock on hand, replenishment alerts, and damage tracking for Takoradi Main Plant
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              if (inventory.length && !selectedProduct) setSelectedProduct(inventory[0].productId);
              setShowRestockModal(true);
            }}
            className="btn btn-gold btn-sm"
            style={{ fontWeight: 700 }}
          >
            📥 Restock Batch
          </button>

          <button
            onClick={() => {
              if (inventory.length && !selectedProduct) setSelectedProduct(inventory[0].productId);
              setShowDamageModal(true);
            }}
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 600, color: '#DC2626' }}
          >
            ⚠️ Log Damaged Stock
          </button>

          <button
            onClick={exportInventoryToCSV}
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 600 }}
          >
            📥 Export CSV
          </button>
        </div>
      </div>

      {actionMsg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '0.75rem 1.25rem', borderRadius: '8px', fontWeight: 600 }}>
          {actionMsg}
        </div>
      )}

      {/* Metrics Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #0284C7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Units On Hand
            </span>
            <span style={{ fontSize: '1.2rem' }}>📦</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0284C7' }}>
            {m.totalUnitsOnHand.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            Across {m.totalItems} active factory SKUs
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #10B981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Inventory Valuation (Cost)
            </span>
            <span style={{ fontSize: '1.2rem' }}>💎</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#059669' }}>
            GH₵ {m.totalStockValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            Factory cost value of stock in warehouse
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: `4px solid ${m.lowStockAlertCount > 0 ? '#EF4444' : '#10B981'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Reorder Alerts
            </span>
            <span style={{ fontSize: '1.2rem' }}>{m.lowStockAlertCount > 0 ? '⚠️' : '✅'}</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: m.lowStockAlertCount > 0 ? '#DC2626' : '#059669' }}>
            {m.lowStockAlertCount} Alerts
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            {m.lowStockAlertCount > 0 ? 'Items below reorder threshold' : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '1.25rem' }}>
          🏭 Factory Plant Warehouse Stock Levels
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0', color: 'var(--primary)' }}>
                <th style={{ padding: '0.75rem' }}>SKU / Product</th>
                <th style={{ padding: '0.75rem' }}>Location</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Stock (Full)</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Empty Ret.</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Reorder Level</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Unit Cost / Price</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLow = item.stockFull <= item.reorderThreshold;
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9', background: isLow ? '#FEF2F2' : 'transparent' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontFamily: 'monospace' }}>{item.sku}</div>
                    </td>
                    <td style={{ padding: '0.75rem', color: '#475569' }}>
                      {item.location || 'Depot Floor'}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 800, fontSize: '1rem', color: isLow ? '#DC2626' : '#0284C7' }}>
                      {item.stockFull} {item.unit}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center', color: '#64748B' }}>
                      {item.stockEmpty > 0 ? `${item.stockEmpty} ${item.unit}` : '—'}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center', color: '#64748B' }}>
                      {item.reorderThreshold} {item.unit}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <span style={{
                        background: isLow ? '#FEE2E2' : '#DCFCE7',
                        color: isLow ? '#B91C1C' : '#15803D',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                        fontWeight: 700,
                        fontSize: '0.72rem',
                      }}>
                        {isLow ? '⚠️ LOW STOCK' : '✓ HEALTHY'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                      <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Cost: GH₵ {item.unitCost.toFixed(2)}</div>
                      <div style={{ fontWeight: 700, color: 'var(--primary)' }}>Price: GH₵ {item.sellingPrice.toFixed(2)}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock Modal */}
      {showRestockModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(10, 61, 98, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem',
        }}>
          <div className="glass-card" style={{ background: '#FFFFFF', padding: '2rem', maxWidth: '440px', width: '100%', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: 0 }}>
                📥 Restock Finished Batch
              </h3>
              <button
                onClick={() => setShowRestockModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRestockSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Select Product
                </label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '0.6rem' }}
                >
                  {inventory.map((i) => (
                    <option key={i.productId} value={i.productId}>
                      {i.name} (Current: {i.stockFull} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Quantity Restocked
                </label>
                <input
                  type="number"
                  placeholder="e.g. 100"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Batch / Quality Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Morning packaging run shift A"
                  value={notesOrReason}
                  onChange={(e) => setNotesOrReason(e.target.value)}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowRestockModal(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-gold btn-sm"
                  style={{ fontWeight: 800 }}
                >
                  {submitting ? 'Updating...' : 'Confirm Restock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Damage Modal */}
      {showDamageModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(10, 61, 98, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem',
        }}>
          <div className="glass-card" style={{ background: '#FFFFFF', padding: '2rem', maxWidth: '440px', width: '100%', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', color: '#DC2626', margin: 0 }}>
                ⚠️ Log Damaged / Defective Stock
              </h3>
              <button
                onClick={() => setShowDamageModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleDamageSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Select Product
                </label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '0.6rem' }}
                >
                  {inventory.map((i) => (
                    <option key={i.productId} value={i.productId}>
                      {i.name} (Current: {i.stockFull} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Damaged Quantity
                </label>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Damage Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leaking seal or transport crack"
                  value={notesOrReason}
                  onChange={(e) => setNotesOrReason(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowDamageModal(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-secondary btn-sm"
                  style={{ fontWeight: 800, background: '#DC2626', color: '#FFFFFF' }}
                >
                  {submitting ? 'Saving...' : 'Deduct Damaged Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
