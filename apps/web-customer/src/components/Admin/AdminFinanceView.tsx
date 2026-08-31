'use client';

import React, { useState, useEffect } from 'react';

type Expense = {
  id: string;
  branchId: string;
  category: 'FUEL' | 'UTILITIES' | 'SUPPLIES' | 'MAINTENANCE' | 'SALARIES' | 'OTHER';
  title: string;
  amount: number;
  expenseDate: string;
  recordedBy: string;
  notes?: string;
};

type PnLSummary = {
  totalRevenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  operatingExpenses: number;
  netProfit: number;
  profitMarginPct: number;
  totalOrders: number;
  averageOrderValue: number;
};

type CategoryBreakdown = {
  category: string;
  total: number;
  pct: number;
};

interface AdminFinanceViewProps {
  token: string;
  isAdmin: boolean;
}

export const AdminFinanceView: React.FC<AdminFinanceViewProps> = ({ token, isAdmin }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<PnLSummary | null>(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryBreakdown[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');

  // Form State for Recording New Expense
  const [showAddModal, setShowAddModal] = useState(false);
  const [category, setCategory] = useState<'FUEL' | 'UTILITIES' | 'SUPPLIES' | 'MAINTENANCE' | 'SALARIES' | 'OTHER'>('SUPPLIES');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const [pnlRes, expRes] = await Promise.all([
        fetch('/api/admin/finance/pnl', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/admin/finance/expenses', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const pnlData = await pnlRes.json();
      const expData = await expRes.json();

      if (pnlData.success) {
        setSummary(pnlData.summary);
        setCategoryBreakdown(pnlData.expenseBreakdown || []);
      }
      if (expData.success) {
        setExpenses(expData.expenses || []);
      }
    } catch (err) {
      console.error('Failed to load financial data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, [token]);

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setActionMsg('');

    if (!title || !amount || Number(amount) <= 0) {
      setErrorMsg('Please enter a valid expense title and amount.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/finance/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category,
          title,
          amount: parseFloat(amount),
          expenseDate,
          notes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMsg(`✓ Logged: ${title} (GH₵ ${parseFloat(amount).toFixed(2)})`);
        setTitle('');
        setAmount('');
        setNotes('');
        setShowAddModal(false);
        fetchFinanceData();
      } else {
        setErrorMsg(data.error || 'Failed to save expense');
      }
    } catch (err) {
      setErrorMsg('Network error while saving expense.');
    } finally {
      setSubmitting(false);
    }
  };

  const exportExpensesToCSV = () => {
    if (!expenses.length) return;
    const headers = ['ID', 'Date', 'Category', 'Title', 'Amount (GHS)', 'Recorded By', 'Notes'];
    const rows = expenses.map((e) => [
      e.id,
      e.expenseDate,
      e.category,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      `"${e.recordedBy.replace(/"/g, '""')}"`,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Actual_Ice_Expenses_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredExpenses = selectedCategoryFilter === 'ALL'
    ? expenses
    : expenses.filter((e) => e.category === selectedCategoryFilter);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'FUEL': return '#F59E0B';
      case 'UTILITIES': return '#3B82F6';
      case 'SUPPLIES': return '#10B981';
      case 'MAINTENANCE': return '#8B5CF6';
      case 'SALARIES': return '#EC4899';
      default: return '#64748B';
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏳</div>
        Calculating plant financial P&L and operational logs...
      </div>
    );
  }

  const s = summary || {
    totalRevenue: 0,
    costOfGoodsSold: 0,
    grossProfit: 0,
    operatingExpenses: 0,
    netProfit: 0,
    profitMarginPct: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  };

  const isNetPositive = s.netProfit >= 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Banner Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--primary)', margin: 0 }}>
            💰 Plant Financial Management & P&L Statement
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
            Live revenue breakdown, industrial operational expenses, and gross/net margins
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-gold btn-sm"
            style={{ fontWeight: 700 }}
          >
            ➕ Record Plant Expense
          </button>

          <button
            onClick={exportExpensesToCSV}
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 600 }}
          >
            📥 Export CSV
          </button>

          <button
            onClick={() => window.print()}
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 600 }}
          >
            🖨️ Print Financial Statement
          </button>
        </div>
      </div>

      {actionMsg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '0.75rem 1.25rem', borderRadius: '8px', fontWeight: 600 }}>
          {actionMsg}
        </div>
      )}

      {/* KPI Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        {/* Total Revenue */}
        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #0284C7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Gross Revenue
            </span>
            <span style={{ fontSize: '1.2rem' }}>📈</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0284C7' }}>
            GH₵ {s.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            {s.totalOrders} total delivered/completed orders
          </div>
        </div>

        {/* Cost of Goods Sold */}
        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #F59E0B' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Cost of Goods (COGS)
            </span>
            <span style={{ fontSize: '1.2rem' }}>🏭</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#D97706' }}>
            GH₵ {s.costOfGoodsSold.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            Filtration, caps, sachet film & raw materials
          </div>
        </div>

        {/* Operating Expenses */}
        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #EF4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Operating Expenses
            </span>
            <span style={{ fontSize: '1.2rem' }}>⛽</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#DC2626' }}>
            GH₵ {s.operatingExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
            Fuel, utilities, plant maintenance & crew
          </div>
        </div>

        {/* Net Profit */}
        <div className="glass-card" style={{ padding: '1.5rem', borderLeft: `4px solid ${isNetPositive ? '#10B981' : '#EF4444'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Net Profit
            </span>
            <span style={{ fontSize: '1.2rem' }}>{isNetPositive ? '💎' : '⚠️'}</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: isNetPositive ? '#059669' : '#DC2626' }}>
            GH₵ {s.netProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: isNetPositive ? '#047857' : '#B91C1C', marginTop: '0.35rem' }}>
            {s.profitMarginPct}% Net Profit Margin
          </div>
        </div>
      </div>

      {/* Visual Comparison Chart & Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        {/* Visual Bar Comparison Chart */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
            📊 Executive Financial Flow
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '1.5rem' }}>
            Direct comparison of revenue generation against factory expenditures
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Revenue Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Gross Revenue</span>
                <span style={{ fontWeight: 800, color: '#0284C7' }}>GH₵ {s.totalRevenue.toFixed(2)} (100%)</span>
              </div>
              <div style={{ width: '100%', height: '18px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #0284C7, #38BDF8)', borderRadius: '999px' }} />
              </div>
            </div>

            {/* COGS Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Cost of Goods Sold (COGS)</span>
                <span style={{ fontWeight: 800, color: '#D97706' }}>
                  GH₵ {s.costOfGoodsSold.toFixed(2)} ({s.totalRevenue > 0 ? Math.round((s.costOfGoodsSold / s.totalRevenue) * 100) : 0}%)
                </span>
              </div>
              <div style={{ width: '100%', height: '18px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(100, s.totalRevenue > 0 ? (s.costOfGoodsSold / s.totalRevenue) * 100 : 0)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #F59E0B, #FBBF24)',
                  borderRadius: '999px',
                }} />
              </div>
            </div>

            {/* Operating Expenses Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Operating Expenses</span>
                <span style={{ fontWeight: 800, color: '#DC2626' }}>
                  GH₵ {s.operatingExpenses.toFixed(2)} ({s.totalRevenue > 0 ? Math.round((s.operatingExpenses / s.totalRevenue) * 100) : 0}%)
                </span>
              </div>
              <div style={{ width: '100%', height: '18px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(100, s.totalRevenue > 0 ? (s.operatingExpenses / s.totalRevenue) * 100 : 0)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #EF4444, #F87171)',
                  borderRadius: '999px',
                }} />
              </div>
            </div>

            {/* Net Profit Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Net Retained Profit</span>
                <span style={{ fontWeight: 800, color: isNetPositive ? '#059669' : '#DC2626' }}>
                  GH₵ {s.netProfit.toFixed(2)} ({s.profitMarginPct}%)
                </span>
              </div>
              <div style={{ width: '100%', height: '18px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.max(0, Math.min(100, s.profitMarginPct))}%`,
                  height: '100%',
                  background: isNetPositive ? 'linear-gradient(90deg, #10B981, #34D399)' : '#DC2626',
                  borderRadius: '999px',
                }} />
              </div>
            </div>
          </div>
        </div>

        {/* Expense Category Distribution */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary)', marginBottom: '0.35rem' }}>
            🏷️ Expense Allocation
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '1.5rem' }}>
            Operational spend categorized by plant utility & maintenance requirements
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {categoryBreakdown.map((item) => (
              <div key={item.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{item.category}</span>
                  <span style={{ fontWeight: 700, color: '#334155' }}>
                    GH₵ {item.total.toFixed(2)} ({item.pct}%)
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, item.pct)}%`,
                    height: '100%',
                    background: getCategoryColor(item.category),
                    borderRadius: '999px',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expense Log Table Section */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', margin: 0 }}>
              📋 Detailed Plant Expense Ledger
            </h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Showing {filteredExpenses.length} entries
            </span>
          </div>

          {/* Filter Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {['ALL', 'FUEL', 'UTILITIES', 'SUPPLIES', 'MAINTENANCE', 'SALARIES', 'OTHER'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                style={{
                  background: selectedCategoryFilter === cat ? 'var(--primary)' : '#F1F5F9',
                  color: selectedCategoryFilter === cat ? '#FFFFFF' : '#475569',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No expenses recorded under this category yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '650px', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0', color: 'var(--primary)' }}>
                  <th style={{ padding: '0.75rem' }}>Date</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Title & Description</th>
                  <th style={{ padding: '0.75rem' }}>Recorded By</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Amount (GH₵)</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((e) => (
                  <tr key={e.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.75rem', color: '#64748B', fontFamily: 'monospace' }}>
                      {e.expenseDate}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        background: `${getCategoryColor(e.category)}18`,
                        color: getCategoryColor(e.category),
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                      }}>
                        {e.category}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                      <div>{e.title}</div>
                      {e.notes && (
                        <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 400, marginTop: '2px' }}>
                          {e.notes}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#475569' }}>
                      {e.recordedBy}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 800, color: '#DC2626' }}>
                      GH₵ {e.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Expense Modal */}
      {showAddModal && (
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
          <div className="glass-card" style={{ background: '#FFFFFF', padding: '2rem', maxWidth: '480px', width: '100%', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: 0 }}>
                ➕ Log Plant Operational Expense
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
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

            <form onSubmit={handleRecordExpense}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Expense Category
                </label>
                <select
                  value={category}
                  onChange={(e: any) => setCategory(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '0.6rem' }}
                >
                  <option value="SUPPLIES">SUPPLIES (Roll films, bottles, caps, filter media)</option>
                  <option value="UTILITIES">UTILITIES (ECG Electricity, GWCL water tariffs)</option>
                  <option value="FUEL">FUEL (Tricycle delivery fleet fuel)</option>
                  <option value="MAINTENANCE">MAINTENANCE (UV sterilizers, pump service)</option>
                  <option value="SALARIES">SALARIES (Shift labor & loading crew)</option>
                  <option value="OTHER">OTHER (Administrative / municipal levies)</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Title / Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g., 500kg Polyethylene Roll Film"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Amount (GH₵)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                    Expense Date
                  </label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.3rem' }}>
                  Additional Notes (Optional)
                </label>
                <textarea
                  placeholder="e.g., Purchased from Takoradi Harbour industrial supplier with receipt"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field"
                  rows={2}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
                  {submitting ? 'Recording...' : 'Save Plant Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
