'use client';

import React, { useState, useRef, useCallback } from 'react';
import { 
  Users, 
  Phone, 
  Mail, 
  MapPin, 
  RotateCcw, 
  DollarSign, 
  Award, 
  Send, 
  Search,
  Building,
  Camera,
  Upload,
  X,
  Trash2,
  CheckCircle,
  UserCircle2
} from 'lucide-react';

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  type: 'INDIVIDUAL' | 'COMMERCIAL';
  address: string;
  emptyBottlesHeld: number;
  creditBalance: number;
  loyaltyPoints: number;
  clvScore: number;
  lastOrderDate: string;
  avatarUrl?: string;
}

function CustomerAvatarModal({
  customer,
  onSave,
  onClose,
}: {
  customer: CustomerItem;
  onSave: (url: string) => void;
  onClose: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, []);

  const handleSave = () => {
    if (!preview) return;
    onSave(preview);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1000);
  };

  const handleReset = () => { onSave(''); onClose(); };

  const initials = customer.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const currentAvatar = preview ?? customer.avatarUrl;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">Customer Photo</h2>
            <p className="text-xs text-slate-500 truncate max-w-[200px]">{customer.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Avatar preview */}
        <div className="p-5 flex flex-col items-center gap-4">
          <div className="relative">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={customer.name}
                className="w-24 h-24 rounded-full object-cover object-top shadow-lg ring-4 ring-sky-100"
              />
            ) : (
              <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg ring-4 ring-sky-100 text-2xl font-black text-white ${customer.type === 'COMMERCIAL' ? 'bg-gradient-to-br from-purple-500 to-indigo-600' : 'bg-gradient-to-br from-sky-500 to-blue-600'}`}>
                {initials}
              </div>
            )}
            {preview && (
              <span className="absolute bottom-1 right-1 bg-sky-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                Preview
              </span>
            )}
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`w-full border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${dragOver ? 'border-sky-400 bg-sky-50' : 'border-slate-200 hover:border-sky-400 hover:bg-sky-50/50'}`}
          >
            <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
            <p className="text-sm font-semibold text-slate-700">Click or drag to upload</p>
            <p className="text-xs text-slate-400 mt-0.5">PNG, JPG, WEBP</p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between px-5 pb-5 gap-3">
          <button onClick={handleReset} className="flex items-center space-x-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold px-3 py-2 rounded-lg hover:bg-rose-50 transition">
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove Photo</span>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!preview}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${saved ? 'bg-emerald-500 text-white' : preview ? 'bg-sky-600 hover:bg-sky-500 text-white shadow' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
            >
              {saved ? <><CheckCircle className="w-3.5 h-3.5" /> Saved!</> : <>Save Photo</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>([
    {
      id: 'cust-1',
      name: 'Grace Addo',
      phone: '+233 55 333 3333',
      email: 'grace.addo@gmail.com',
      type: 'INDIVIDUAL',
      address: 'Plot 12, Anaji Estate Extension, Takoradi',
      emptyBottlesHeld: 4,
      creditBalance: 0.00,
      loyaltyPoints: 18,
      clvScore: 480.00,
      lastOrderDate: 'Today',
    },
    {
      id: 'cust-2',
      name: 'Western Logistics Ltd (Takoradi Port Office)',
      phone: '+233 50 444 4444',
      email: 'ops@westernlogistics.gh',
      type: 'COMMERCIAL',
      address: 'Harbour Commercial Complex, 2nd Floor, Takoradi Harbour',
      emptyBottlesHeld: 18,
      creditBalance: 420.00,
      loyaltyPoints: 50,
      clvScore: 3200.00,
      lastOrderDate: 'Today',
    },
    {
      id: 'cust-3',
      name: 'Dr. Samuel Mensah',
      phone: '+233 27 555 5555',
      email: 'dr.mensah@clinic.gh',
      type: 'INDIVIDUAL',
      address: 'House 4, Beach Road, Chapel Hill, Takoradi',
      emptyBottlesHeld: 6,
      creditBalance: 0.00,
      loyaltyPoints: 24,
      clvScore: 680.00,
      lastOrderDate: '2 days ago',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAvatarSave = (customerId: string, url: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, avatarUrl: url || undefined } : c))
    );
  };

  const editingCustomer = customers.find((c) => c.id === editingCustomerId) ?? null;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Customer CRM & Bottle Balance Ledger</h2>
          <p className="text-sm text-slate-500">Directory of residential & corporate water clients with deposit balances</p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search customer, phone, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 w-72 shadow-sm"
          />
        </div>
      </div>

      {/* CUSTOMER DIRECTORY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => {
          const initials = c.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
          return (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  {/* Avatar with camera button */}
                  <button
                    onClick={() => setEditingCustomerId(c.id)}
                    className="relative group shrink-0"
                    title="Change profile photo"
                  >
                    {c.avatarUrl ? (
                      <img
                        src={c.avatarUrl}
                        alt={c.name}
                        className="w-12 h-12 rounded-full object-cover object-top ring-2 ring-slate-200 group-hover:ring-sky-400 transition shadow"
                      />
                    ) : (
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-black text-white ring-2 ring-slate-200 group-hover:ring-sky-400 transition shadow ${c.type === 'COMMERCIAL' ? 'bg-gradient-to-br from-purple-500 to-indigo-600' : 'bg-gradient-to-br from-sky-500 to-blue-600'}`}>
                        {initials}
                      </div>
                    )}
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-white group-hover:bg-sky-500 border border-slate-200 group-hover:border-sky-500 rounded-full flex items-center justify-center transition shadow-sm">
                      <Camera className="w-2.5 h-2.5 text-slate-500 group-hover:text-white" />
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c.type === 'COMMERCIAL' ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'}`}>
                      {c.type}
                    </span>
                    <div className="flex items-center space-x-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-xs font-bold">
                      <Award className="w-3.5 h-3.5" />
                      <span>{c.loyaltyPoints} Pts</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  <h3 className="font-bold text-base text-slate-900">{c.name}</h3>
                  <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>{c.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span className="truncate">{c.address}</span>
                  </div>
                </div>

                {/* BOTTLE & CREDIT LEDGER */}
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-100">
                    <p className="text-amber-800 font-semibold flex items-center space-x-1">
                      <RotateCcw className="w-3 h-3 text-amber-600" />
                      <span>Bottles Held</span>
                    </p>
                    <p className="font-black text-amber-950 text-base mt-0.5">{c.emptyBottlesHeld} pcs</p>
                    <p className="text-[10px] text-amber-700">Dep: GHS {c.emptyBottlesHeld * 50}</p>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-slate-600 font-semibold flex items-center space-x-1">
                      <DollarSign className="w-3 h-3 text-emerald-600" />
                      <span>Credit Balance</span>
                    </p>
                    <p className={`font-black text-base mt-0.5 ${c.creditBalance > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                      GHS {c.creditBalance.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-slate-400">CLV: GHS {c.clvScore}</p>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="pt-3 border-t border-slate-100 flex items-center space-x-2">
                <a
                  href={`tel:${c.phone}`}
                  className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2 rounded-xl transition"
                >
                  Call
                </a>
                <a
                  href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(c.name)}%2C%20this%20is%20Actual%20Ice%20Minerals.%20Would%20you%20like%20to%20schedule%20your%20next%20water%20delivery%20refill%3F`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-xl transition shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Avatar Modal */}
      {editingCustomer && (
        <CustomerAvatarModal
          customer={editingCustomer}
          onSave={(url) => handleAvatarSave(editingCustomer.id, url)}
          onClose={() => setEditingCustomerId(null)}
        />
      )}
    </div>
  );
}


