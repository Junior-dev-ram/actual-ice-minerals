'use client';

import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Receipt, 
  Download, 
  Plus, 
  PieChart, 
  Calendar,
  Fuel,
  Wrench,
  Zap,
  Package
} from 'lucide-react';

interface ExpenseItem {
  id: string;
  category: 'FUEL' | 'MAINTENANCE' | 'SUPPLIES' | 'UTILITIES';
  title: string;
  amount: number;
  date: string;
}

export default function FinancePage() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    {
      id: 'exp-1',
      category: 'FUEL',
      title: 'Diesel for Delivery Van GW-4582-22 (Full Tank)',
      amount: 350.00,
      date: new Date().toISOString().slice(0, 10),
    },
    {
      id: 'exp-2',
      category: 'SUPPLIES',
      title: 'Polycarbonate Caps & Safety Shrink Film (5000 units)',
      amount: 850.00,
      date: new Date().toISOString().slice(0, 10),
    },
    {
      id: 'exp-3',
      category: 'MAINTENANCE',
      title: 'Cargo Tricycle Brake Service & Oil Change',
      amount: 180.00,
      date: new Date().toISOString().slice(0, 10),
    },
    {
      id: 'exp-4',
      category: 'UTILITIES',
      title: 'Bottling Plant Water Filtration & Power Bill',
      amount: 620.00,
      date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState<'FUEL' | 'MAINTENANCE' | 'SUPPLIES' | 'UTILITIES'>('FUEL');

  const totalRevenue = 417.00 * 18; // Simulated Month-to-date
  const costOfGoodsSold = totalRevenue * 0.38;
  const grossProfit = totalRevenue - costOfGoodsSold;
  const totalOperatingExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = grossProfit - totalOperatingExpenses;
  const netMargin = Math.round((netProfit / totalRevenue) * 100);

  const handleAddExpense = () => {
    if (!newTitle || !newAmount) return;
    const item: ExpenseItem = {
      id: `exp-${Date.now()}`,
      category: newCategory,
      title: newTitle,
      amount: Number(newAmount),
      date: new Date().toISOString().slice(0, 10),
    };
    setExpenses([item, ...expenses]);
    setModalOpen(false);
    setNewTitle('');
    setNewAmount('');
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Financial Statements & P&L</h2>
          <p className="text-sm text-slate-500">Automated income statements, cost breakdown, and operating expense tracking</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Log Expense</span>
          </button>
          <button
            onClick={() => alert('Exporting Actual Ice Minerals P&L Statement to PDF...')}
            className="flex items-center space-x-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-300 transition shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Statement</span>
          </button>
        </div>
      </div>

      {/* P&L EXECUTIVE SUMMARY NUMBERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Gross Sales Revenue</span>
          <p className="text-2xl font-black text-slate-900 mt-2">GHS {totalRevenue.toLocaleString()}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">+22% month-over-month</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Cost of Goods Sold (COGS)</span>
          <p className="text-2xl font-black text-slate-900 mt-2">GHS {Math.round(costOfGoodsSold).toLocaleString()}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Water extraction, caps & PET</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Operating Expenses</span>
          <p className="text-2xl font-black text-rose-600 mt-2">GHS {totalOperatingExpenses.toLocaleString()}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Fuel, repairs & power</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 rounded-2xl text-white shadow-lg">
          <span className="text-xs font-semibold text-emerald-100 uppercase">Net Company Profit</span>
          <p className="text-2xl font-black text-white mt-2">GHS {Math.round(netProfit).toLocaleString()}</p>
          <p className="text-xs text-emerald-100 font-bold mt-1">{netMargin}% Net Margin</p>
        </div>
      </div>

      {/* EXPENSE LEDGER TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">Operating Expense Log</h3>
          <span className="text-xs font-semibold text-slate-500">{expenses.length} Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Expense Description</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Amount (GHS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-4">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    {exp.title}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {exp.date}
                  </td>
                  <td className="px-5 py-4 font-black text-slate-900 text-right">
                    GHS {exp.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* LOG EXPENSE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Record Operational Expense</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Category:</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-sm font-semibold text-slate-800"
              >
                <option value="FUEL">Fuel for Delivery Vehicles</option>
                <option value="MAINTENANCE">Vehicle / Machinery Maintenance</option>
                <option value="SUPPLIES">Bottling Caps, Labels & PET Preforms</option>
                <option value="UTILITIES">Plant Electricity & Water Treatment</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Description:</label>
              <input
                type="text"
                placeholder="e.g., Van diesel refill at Total Ridge"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Amount (GHS):</label>
              <input
                type="number"
                placeholder="0.00"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">
                Cancel
              </button>
              <button onClick={handleAddExpense} className="px-5 py-2 text-xs font-bold bg-sky-600 text-white rounded-xl shadow">
                Save Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
