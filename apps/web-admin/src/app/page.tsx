'use client';

import React from 'react';
import { 
  DollarSign, 
  Package, 
  Truck, 
  RotateCcw, 
  AlertTriangle, 
  PlusCircle, 
  Receipt, 
  Share2, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight 
} from 'lucide-react';

export default function DashboardOverview() {
  const kpis = [
    {
      title: "Today's Revenue",
      value: "GHS 417.00",
      subtext: "+14% vs yesterday",
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    {
      title: "Orders Delivered",
      value: "14 / 18",
      subtext: "78% daily target completed",
      icon: CheckCircle2,
      color: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      title: "Active Delivery Fleet",
      value: "3 Drivers",
      subtext: "2 on delivery, 1 available",
      icon: Truck,
      color: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    {
      title: "Empty 5-Gal to Collect",
      value: "13 Bottles",
      subtext: "Return value: GHS 650.00",
      icon: RotateCcw,
      color: "bg-amber-50 text-amber-600 border-amber-200",
    },
  ];

  const recentOrders = [
    {
      id: 'AIM-202608-10023',
      customer: 'Grace Addo',
      address: 'Plot 12, Anaji Estate Extension, Takoradi',
      items: '3x 5-Gallon Dispenser Water',
      total: 'GHS 68.00',
      status: 'OUT_FOR_DELIVERY',
      driver: 'Kwame Asante',
      time: '10 mins ago',
    },
    {
      id: 'AIM-202608-10024',
      customer: 'Western Logistics Ltd',
      address: 'Harbour Commercial Complex, Takoradi Port Gate 3',
      items: '10x 5-Gallon Dispenser Water',
      total: 'GHS 210.00',
      status: 'CONFIRMED',
      driver: 'Unassigned',
      time: '25 mins ago',
    },
    {
      id: 'AIM-202608-10022',
      customer: 'Dr. Samuel Mensah',
      address: 'House 4, Beach Road, Chapel Hill, Takoradi',
      items: '2x 1.5L Pack (12 bottles)',
      total: 'GHS 100.00',
      status: 'DELIVERED',
      driver: 'Ibrahim Salifu',
      time: '1 hour ago',
    },
  ];

  return (
    <div className="space-y-6">
      {/* WELCOME BANNER & QUICK ACTIONS */}
      <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-indigo-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="bg-sky-500/20 text-sky-300 border border-sky-400/30 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Kwesimintsim Highway Plant (Opp. Risen Christ Church)
          </span>
          <h2 className="text-2xl font-bold mt-2 text-white">Good day, Actual Man!</h2>
          <p className="text-sky-200 text-sm mt-1">
            Plant operations running at optimal capacity. Dispatch deliveries in progress across Takoradi & Kwesimintsim.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href="/orders"
            className="flex items-center space-x-2 bg-sky-500 hover:bg-sky-400 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Phone Order</span>
          </a>
          <a
            href="/finance"
            className="flex items-center space-x-2 bg-slate-800/80 hover:bg-slate-800 text-slate-100 px-4 py-2.5 rounded-xl font-medium text-sm border border-slate-700 transition"
          >
            <Receipt className="w-4 h-4" />
            <span>Log Fuel / Expense</span>
          </a>
          <a
            href="/ai-studio"
            className="flex items-center space-x-2 bg-indigo-600/80 hover:bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm border border-indigo-400/30 transition"
          >
            <Share2 className="w-4 h-4" />
            <span>AI Business Brief</span>
          </a>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {kpi.title}
                </span>
                <div className={`p-2 rounded-xl border ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
                <p className="text-xs font-medium text-slate-500 mt-1">{kpi.subtext}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* INVENTORY HEALTH & LOW STOCK ALERT BANNER */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1 text-sm">
          <p className="font-bold text-amber-950">Inventory Advisory: Sachet Water Bags Approaching Reorder Point</p>
          <p className="text-amber-800 text-xs mt-0.5">
            North Depot currently holds 180 full 5-gallon bottles and 650 sachet bags. Projected demand for tomorrow requires 1 additional packaging run at 2:00 PM.
          </p>
        </div>
        <a
          href="/inventory"
          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition shrink-0"
        >
          View Stock
        </a>
      </div>

      {/* TWO-COLUMN OPERATIONAL VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LIVE DISPATCH ORDERS */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900">Live Orders & Dispatch Feed</h3>
              <p className="text-xs text-slate-500">Real-time status of water orders across delivery zones</p>
            </div>
            <a
              href="/orders"
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center space-x-1"
            >
              <span>View All Orders</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="divide-y divide-slate-100 mt-2">
            {recentOrders.map((ord) => (
              <div key={ord.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-900">{ord.id}</span>
                    <span className="text-xs font-semibold text-slate-600">• {ord.customer}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate max-w-sm">{ord.address}</p>
                  <p className="text-xs font-medium text-sky-700">{ord.items}</p>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <p className="font-bold text-sm text-slate-900">{ord.total}</p>
                  <span
                    className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      ord.status === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ord.status === 'OUT_FOR_DELIVERY'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {ord.status.replace(/_/g, ' ')}
                  </span>
                  <p className="text-[10px] text-slate-400">{ord.driver}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FLEET TELEMETRY & DRIVERS ON DUTY */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">Fleet Status</h3>
              <p className="text-xs text-slate-500">Live delivery vehicles on route</p>
            </div>

            <div className="space-y-3 mt-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-xs">
                    KA
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-900">Kwame Asante</p>
                    <p className="text-[11px] text-slate-500">Van: GW-4582-22 (Ridge Zone)</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                  On Route
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">
                    IS
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-900">Ibrahim Salifu</p>
                    <p className="text-[11px] text-slate-500">Tricycle: GT-9104-23 (Airport)</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  Available
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between opacity-60">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                    EO
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-900">Emmanuel Osei</p>
                    <p className="text-[11px] text-slate-500">Pickup: GN-7811-21</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-600">Off Duty</span>
              </div>
            </div>
          </div>

          <a
            href="/fleet"
            className="w-full text-center mt-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 rounded-xl transition"
          >
            Open Live GPS Map
          </a>
        </div>
      </div>
    </div>
  );
}
