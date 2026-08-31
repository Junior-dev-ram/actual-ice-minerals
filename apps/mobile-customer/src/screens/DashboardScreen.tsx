import React, { useState } from 'react';
import {
  Droplets,
  MapPin,
  Clock,
  Truck,
  Gift,
  Plus,
  Minus,
  Phone,
  Send,
  CreditCard,
  X,
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  size: string;
  price: number;
  isReturnable: boolean;
  desc: string;
  image?: string;
}

interface OrderPayload {
  customerEmail: string;
  address: string;
  landmark: string;
  slot: string;
  paymentMethod: 'MOMO' | 'CASH';
  items: { productId: string; qty: number }[];
  total: number;
}

export default function DashboardScreen({
  userEmail,
  onBack,
}: {
  userEmail: string;
  onBack: () => void;
}) {
  // ----- Static product list (same as catalog) -----
  const products: Product[] = [
    {
      id: 'prod-1',
      name: '5‑Gallon Dispenser Bottle Refill (Filling)',
      size: '18.9L Returnable Dispenser Bottle',
      price: 5.0,
      isReturnable: true,
      desc: 'Hygienic refill / filling of 5‑gallon natural mineral water dispenser bottles with free bottle swap.',
      image: '/images/dispenser-bottle.jpg',
    },
    {
      id: 'prod-2',
      name: 'Sachet Water Bag (60 pcs)',
      size: '60 x 500ml Filtered Sachets',
      price: 6.0,
      isReturnable: false,
      desc: 'Hygienically micro‑filtered fresh drinking water bag (60 sachets per bag).',
      image: '/images/sachet-water.jpg',
    },
  ];

  // ----- UI state -----
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [address, setAddress] = useState('Plot 12, Anaji Estate Extension, Takoradi');
  const [landmark, setLandmark] = useState('Near Russian Embassy, cream gate with solar lights');
  const [slot, setSlot] = useState('10:00 - 12:00 (Morning)');
  const [paymentMethod, setPaymentMethod] = useState<'MOMO' | 'CASH'>('MOMO');
  const [submitting, setSubmitting] = useState(false);

  const updateQty = (id: string, delta: number) => {
    setQuantities(prev => {
      const newQty = Math.max(0, (prev[id] ?? 0) + delta);
      const copy = { ...prev };
      if (newQty === 0) delete copy[id];
      else copy[id] = newQty;
      return copy;
    });
  };

  const subtotal = products.reduce((sum, p) => sum + p.price * (quantities[p.id] ?? 0), 0);
  const depositFee =
    Object.entries(quantities).reduce((acc, [pid, qty]) => {
      const prod = products.find(p => p.id === pid);
      if (prod?.isReturnable) return acc + qty * 50; // GHS 50 per returnable bottle
      return acc;
    }, 0);
  const deliveryFee = subtotal > 0 ? 10 : 0;
  const total = subtotal + depositFee + deliveryFee;

  const placeOrder = async () => {
    if (total === 0) {
      alert('Please select at least one product.');
      return;
    }
    setSubmitting(true);
    const payload: OrderPayload = {
      customerEmail: userEmail,
      address,
      landmark,
      slot,
      paymentMethod,
      items: Object.entries(quantities).map(([pid, qty]) => ({ productId: pid, qty })),
      total,
    };
    try {
      const resp = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || ''}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) throw new Error('Network response not ok');
      const data = await resp.json();
      alert('✅ Order placed! Reference: ' + data.id);
      setQuantities({});
    } catch (e) {
      console.error(e);
      alert('❌ Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="p-2 rounded-full bg-slate-200 hover:bg-slate-300">
          <X className="w-4 h-4" />
        </button>
        <h2 className="font-bold text-lg text-slate-800">Place Order</h2>
        <div />
      </div>

      {/* Delivery address */}
      <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
        <label className="block text-xs font-semibold text-slate-600">Delivery Address</label>
        <input
          type="text"
          value={address}
          onChange={e => setAddress(e.target.value)}
          className="w-full border border-slate-200 rounded-lg p-2 text-sm"
        />
        <label className="block text-xs font-semibold text-slate-600 mt-2">Landmark (optional)</label>
        <input
          type="text"
          value={landmark}
          onChange={e => setLandmark(e.target.value)}
          className="w-full border border-slate-200 rounded-lg p-2 text-sm"
          placeholder="e.g. Near Chochoe Junction..."
        />
      </div>

      {/* Slot selector */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <label className="block text-xs font-semibold text-slate-600 mb-1">Select Delivery Slot</label>
        <select
          value={slot}
          onChange={e => setSlot(e.target.value)}
          className="w-full border border-slate-200 rounded-lg p-2 text-sm"
        >
          <option>08:00 - 10:00 (Morning)</option>
          <option>10:00 - 12:00 (Mid‑morning)</option>
          <option>13:00 - 15:00 (Afternoon)</option>
          <option>15:00 - 17:00 (Late afternoon)</option>
        </select>
      </div>

      {/* Payment method */}
      <div className="bg-white p-4 rounded-xl shadow-sm flex space-x-4">
        <button
          onClick={() => setPaymentMethod('MOMO')}
          className={`flex-1 py-2 rounded-md border ${paymentMethod === 'MOMO' ? 'bg-sky-600 text-white' : 'bg-white'}`}
        >
          Mobile Money (M‑Pay)
        </button>
        <button
          onClick={() => setPaymentMethod('CASH')}
          className={`flex-1 py-2 rounded-md border ${paymentMethod === 'CASH' ? 'bg-emerald-600 text-white' : 'bg-white'}`}
        >
          Cash on Delivery
        </button>
      </div>

      {/* Product catalog */}
      <div className="space-y-4">
        {products.map(p => {
          const qty = quantities[p.id] ?? 0;
          return (
            <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm flex">
              <img src={p.image} alt={p.name} className="w-20 h-20 rounded-md object-cover mr-4" />
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800">{p.name}</h3>
                <p className="text-xs text-slate-500">{p.size}</p>
                <p className="text-sm font-medium mt-1">GHS {p.price.toFixed(2)}</p>
                <div className="flex items-center mt-2 space-x-2">
                  <button
                    onClick={() => updateQty(p.id, -1)}
                    className="p-1 rounded-full bg-slate-200 hover:bg-slate-300 disabled:opacity-50"
                    disabled={qty === 0}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center">{qty}</span>
                  <button
                    onClick={() => updateQty(p.id, 1)}
                    className="p-1 rounded-full bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order summary */}
      <div className="bg-white p-4 rounded-xl shadow-sm space-y-2">
        <h4 className="font-semibold text-slate-800">Order Summary</h4>
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>GHS {subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Deposit fee (returnables)</span>
          <span>GHS {depositFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Delivery fee</span>
          <span>GHS {deliveryFee.toFixed(2)}</span>
        </div>
        <hr className="my-2" />
        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>GHS {total.toFixed(2)}</span>
        </div>
        <button
          onClick={placeOrder}
          disabled={submitting || total === 0}
          className="w-full mt-3 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 disabled:opacity-50"
        >
          {submitting ? 'Placing…' : 'Place Order'}
        </button>
      </div>
    </div>
  );
}
