'use client';

import React, { useState } from 'react';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  Plus, 
  UserCheck, 
  Search,
  Filter,
  CheckCircle2
} from 'lucide-react';

interface OrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  landmark: string;
  items: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: 'CONFIRMED' | 'ASSIGNED' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
  driverId: string | null;
  driverName?: string;
  emptyBottlesExpected: number;
}

export default function OrdersManagementPage() {
  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: 'ord-101',
      orderNumber: 'AIM-202608-10023',
      customerName: 'Grace Addo',
      customerPhone: '+233 55 333 3333',
      address: 'Plot 12, Anaji Estate Extension',
      landmark: 'Near Anaji Chochoe Junction, green gate with white pillars',
      items: '3x 5-Gallon Dispenser Water (Bottle Swap)',
      total: 68.00,
      paymentMethod: 'Mobile Money (MTN)',
      paymentStatus: 'PAID',
      status: 'OUT_FOR_DELIVERY',
      driverId: 'drv-1',
      driverName: 'Kwame Asante',
      emptyBottlesExpected: 3,
    },
    {
      id: 'ord-102',
      orderNumber: 'AIM-202608-10024',
      customerName: 'Western Logistics Ltd (Port Office)',
      customerPhone: '+233 50 444 4444',
      address: 'Harbour Commercial Complex, 2nd Floor',
      landmark: 'Directly opposite Takoradi Port Gate 3',
      items: '10x 5-Gallon Dispenser Water',
      total: 210.00,
      paymentMethod: 'Corporate Credit Account',
      paymentStatus: 'PENDING',
      status: 'CONFIRMED',
      driverId: null,
      emptyBottlesExpected: 10,
    },
    {
      id: 'ord-103',
      orderNumber: 'AIM-202608-10022',
      customerName: 'Dr. Samuel Mensah',
      customerPhone: '+233 27 555 5555',
      address: 'House 4, Beach Road, Chapel Hill',
      landmark: 'Behind Atlantic Hotel, sea-view gate',
      items: '2x Pack of 1.5L Mineral Water (12 bottles)',
      total: 100.00,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'PAID',
      status: 'DELIVERED',
      driverId: 'drv-2',
      driverName: 'Ibrahim Salifu',
      emptyBottlesExpected: 0,
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const drivers = [
    { id: 'drv-1', name: 'Kwame Asante (Van: WR-2841-22 - Kwesimintsim)', available: true },
    { id: 'drv-2', name: 'Ibrahim Salifu (Tricycle: WR-9140-23 - Market Circle)', available: true },
    { id: 'drv-3', name: 'Emmanuel Osei (Pickup: WR-7811-21)', available: false },
  ];

  const handleAssignDriver = (driverId: string) => {
    if (!selectedOrder) return;
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrder.id
          ? { ...o, driverId, driverName: driver.name.split(' (')[0], status: 'ASSIGNED' }
          : o
      )
    );
    setAssignModalOpen(false);
    setSelectedOrder(null);
  };

  const handleAdvanceStatus = (orderId: string, nextStatus: 'OUT_FOR_DELIVERY' | 'DELIVERED') => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus, paymentStatus: 'PAID' } : o))
    );
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = filterStatus === 'ALL' || o.status === filterStatus;
    const matchSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerPhone.includes(searchTerm);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* HEADER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Orders & Dispatch Center</h2>
          <p className="text-sm text-slate-500">Live order queue, driver assignments, and bottle returns</p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search customer, phone, or #..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 w-64 shadow-sm"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 shadow-sm focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Waiting for Driver</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
          </select>
        </div>
      </div>

      {/* DISPATCH QUEUE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOrders.map((ord) => (
          <div
            key={ord.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between space-y-4"
          >
            {/* CARD TOP */}
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                  {ord.orderNumber}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    ord.status === 'DELIVERED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ord.status === 'OUT_FOR_DELIVERY'
                      ? 'bg-sky-100 text-sky-800'
                      : ord.status === 'ASSIGNED'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-amber-100 text-amber-800 animate-pulse'
                  }`}
                >
                  {ord.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* CUSTOMER & LOCATION */}
              <div className="mt-4 space-y-1.5">
                <p className="font-bold text-base text-slate-900">{ord.customerName}</p>
                <div className="flex items-center space-x-2 text-xs text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>{ord.customerPhone}</span>
                </div>
                <div className="flex items-start space-x-2 text-xs text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-slate-800">{ord.address}</p>
                    <p className="text-[11px] text-slate-500 italic mt-0.5">"{ord.landmark}"</p>
                  </div>
                </div>
              </div>

              {/* ORDER ITEMS & BOTTLE LEDGER */}
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                <p className="text-xs font-medium text-slate-800 bg-sky-50/70 p-2 rounded-lg border border-sky-100">
                  📦 {ord.items}
                </p>
                {ord.emptyBottlesExpected > 0 && (
                  <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                    🔄 Driver must collect {ord.emptyBottlesExpected} empty 5-gallon bottles
                  </p>
                )}
              </div>
            </div>

            {/* CARD BOTTOM & ACTIONS */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{ord.paymentMethod}</span>
                <span className="font-black text-slate-900 text-sm">GHS {ord.total.toFixed(2)}</span>
              </div>

              {/* DRIVER INFO OR ASSIGN BUTTON */}
              {ord.status === 'CONFIRMED' ? (
                <button
                  onClick={() => {
                    setSelectedOrder(ord);
                    setAssignModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-sm"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>1-Click Assign Driver</span>
                </button>
              ) : ord.status === 'ASSIGNED' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg">
                    <span className="text-slate-500">Driver:</span>
                    <span className="font-bold text-slate-800">{ord.driverName}</span>
                  </div>
                  <button
                    onClick={() => handleAdvanceStatus(ord.id, 'OUT_FOR_DELIVERY')}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 rounded-xl transition"
                  >
                    Mark Out For Delivery
                  </button>
                </div>
              ) : ord.status === 'OUT_FOR_DELIVERY' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs bg-sky-50 p-2 rounded-lg border border-sky-100">
                    <span className="text-sky-700 font-medium">On Van with:</span>
                    <span className="font-bold text-sky-900">{ord.driverName}</span>
                  </div>
                  <button
                    onClick={() => handleAdvanceStatus(ord.id, 'DELIVERED')}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-xl transition"
                  >
                    Confirm Delivered & Paid
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2 text-xs font-bold text-emerald-700 bg-emerald-50 py-2 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Delivery Completed</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 1-CLICK ASSIGN DRIVER MODAL */}
      {assignModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Assign Delivery Vehicle</h3>
              <button
                onClick={() => setAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <p className="font-bold text-slate-900">Order: {selectedOrder.orderNumber}</p>
              <p className="text-slate-600">Customer: {selectedOrder.customerName}</p>
              <p className="text-slate-600">Destination: {selectedOrder.address}</p>
            </div>

            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Available Drivers
            </p>

            <div className="space-y-2">
              {drivers.map((drv) => (
                <button
                  key={drv.id}
                  disabled={!drv.available}
                  onClick={() => handleAssignDriver(drv.id)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-sm transition ${
                    drv.available
                      ? 'border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 cursor-pointer'
                      : 'border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Truck className={`w-4 h-4 ${drv.available ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span className="font-semibold text-slate-800 text-xs">{drv.name}</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      drv.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {drv.available ? 'Ready' : 'Busy'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
