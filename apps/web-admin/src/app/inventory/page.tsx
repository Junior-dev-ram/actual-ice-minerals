'use client';

import React, { useState } from 'react';
import { 
  Boxes, 
  RotateCcw, 
  AlertCircle, 
  Plus, 
  Check, 
  Layers, 
  RefreshCw 
} from 'lucide-react';

interface ProductInventory {
  id: string;
  sku: string;
  name: string;
  type: string;
  fullBottles: number;
  emptyBottles: number;
  heldByCustomers: number;
  reorderThreshold: number;
  unitPrice: number;
  costPrice: number;
  image?: string;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<ProductInventory[]>([
    {
      id: 'prod-1',
      sku: 'AIM-DISP-5GAL-REFILL',
      name: '5-Gallon Dispenser Bottle Refill (18.9L Filling)',
      type: 'DISPENSER_5_GALLON',
      fullBottles: 450,
      emptyBottles: 180,
      heldByCustomers: 320,
      reorderThreshold: 60,
      unitPrice: 5.00,
      costPrice: 1.80,
      image: '/images/dispenser-bottle.jpg',
    },
    {
      id: 'prod-2',
      sku: 'AIM-SACHET-BAG-60',
      name: 'Sachet Water Bag (60 x 500ml Filtered Sachets)',
      type: 'SACHET_BAG_60PCS',
      fullBottles: 650,
      emptyBottles: 0,
      heldByCustomers: 0,
      reorderThreshold: 150,
      unitPrice: 6.00,
      costPrice: 2.50,
      image: '/images/sachet-water.jpg',
    },
  ]);

  const [restockModalOpen, setRestockModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductInventory | null>(null);
  const [restockQty, setRestockQty] = useState(100);

  const handleRestock = () => {
    if (!selectedProduct) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === selectedProduct.id
          ? { ...p, fullBottles: p.fullBottles + restockQty, emptyBottles: Math.max(0, p.emptyBottles - restockQty) }
          : p
      )
    );
    setRestockModalOpen(false);
    setSelectedProduct(null);
  };

  const totalFullBottles = products.reduce((a, b) => a + b.fullBottles, 0);
  const totalEmptyInWarehouse = products.reduce((a, b) => a + b.emptyBottles, 0);
  const totalHeldByCustomers = products.reduce((a, b) => a + b.heldByCustomers, 0);

  return (
    <div className="space-y-6">
      {/* HEADER & SUMMARY CARDS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Warehouse Inventory & Bottle Ledger</h2>
          <p className="text-sm text-slate-500">Live bottling counts, returnable container balance, and restock triggers</p>
        </div>

        <button
          onClick={() => {
            setSelectedProduct(products[0]);
            setRestockModalOpen(true);
          }}
          className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Record Bottling Run</span>
        </button>
      </div>

      {/* THREE BOTTLE METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Stock Ready to Deliver</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalFullBottles} Units</p>
            <p className="text-xs font-medium text-emerald-600 mt-1">Across HQ & North Depot</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Empty 5-Gal in Plant (To Wash)</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalEmptyInWarehouse} Bottles</p>
            <p className="text-xs font-medium text-sky-600 mt-1">Ready for filtration & refill</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-200">
            <RefreshCw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Bottles Held by Customers</p>
            <p className="text-2xl font-black text-amber-900 mt-1">{totalHeldByCustomers} Bottles</p>
            <p className="text-xs font-medium text-amber-600 mt-1">Deposit collateral: GHS {(totalHeldByCustomers * 50).toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* PRODUCT INVENTORY TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">Product Line Inventory</h3>
          <span className="text-xs font-semibold text-slate-500">5 Products Listed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Product SKU / Name</th>
                <th className="px-5 py-3.5">Full Stock</th>
                <th className="px-5 py-3.5">Empty Bottles</th>
                <th className="px-5 py-3.5">With Customers</th>
                <th className="px-5 py-3.5">Unit Price</th>
                <th className="px-5 py-3.5">Cost Margin</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => {
                const margin = Math.round(((p.unitPrice - p.costPrice) / p.unitPrice) * 100);
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-3">
                        {p.image ? (
                          <div className="w-11 h-11 rounded-lg bg-sky-50 border border-sky-100 p-1 flex items-center justify-center shrink-0 shadow-sm">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-400">
                            <Boxes className="w-5 h-5 text-sky-500" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                          <p className="text-xs font-mono text-slate-400 mt-0.5">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block font-black text-base ${p.fullBottles < p.reorderThreshold ? 'text-amber-600' : 'text-slate-900'}`}>
                        {p.fullBottles}
                      </span>
                      {p.fullBottles < p.reorderThreshold && (
                        <span className="ml-2 text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          Low Stock
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {p.emptyBottles > 0 ? `${p.emptyBottles} pcs` : '—'}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {p.heldByCustomers > 0 ? `${p.heldByCustomers} pcs` : '—'}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900">
                      GHS {p.unitPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                        {margin}% Profit
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedProduct(p);
                          setRestockModalOpen(true);
                        }}
                        className="bg-slate-100 hover:bg-sky-50 hover:text-sky-600 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-lg border border-slate-200 transition"
                      >
                        + Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* RESTOCK MODAL */}
      {restockModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Log Bottling Run / Restock</h3>
              <button onClick={() => setRestockModalOpen(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <p className="text-xs text-slate-600">
              Product: <span className="font-bold text-slate-900">{selectedProduct.name}</span>
            </p>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Bottles Filled & Sanitized:
              </label>
              <input
                type="number"
                value={restockQty}
                onChange={(e) => setRestockQty(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setRestockModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRestock}
                className="px-5 py-2 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow"
              >
                Confirm Restock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
