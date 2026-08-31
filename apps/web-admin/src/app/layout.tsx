'use client';

import React, { useState, useRef, useCallback } from 'react';
import { 
  Droplets, 
  LayoutDashboard, 
  PackageSearch, 
  Truck, 
  Users, 
  DollarSign, 
  Bot, 
  Boxes, 
  Building2,
  Bell,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Camera,
  Upload,
  X,
  Trash2,
  CheckCircle
} from 'lucide-react';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [simpleMode, setSimpleMode] = useState(false);
  const [activeBranch, setActiveBranch] = useState('AIM-HQ');
  const [profilePic, setProfilePic] = useState<string>('/actual-man.jpg');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previewPic, setPreviewPic] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { label: 'Overview', href: '/', icon: LayoutDashboard },
    { label: 'Orders & Dispatch', href: '/orders', icon: PackageSearch, badge: '3 Active' },
    { label: 'Inventory & Stock', href: '/inventory', icon: Boxes },
    { label: 'Fleet & Map', href: '/fleet', icon: Truck },
    { label: 'Customers', href: '/customers', icon: Users },
    { label: 'Finance & P&L', href: '/finance', icon: DollarSign },
    { label: "Dad's AI Studio", href: '/ai-studio', icon: Bot, highlight: true },
  ];

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreviewPic(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileChange(file);
  }, []);

  const handleSave = () => {
    if (previewPic) {
      setProfilePic(previewPic);
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        setShowProfileModal(false);
        setPreviewPic(null);
      }, 1200);
    }
  };

  const handleRemove = () => {
    setPreviewPic(null);
    setProfilePic('/actual-man.jpg');
    setShowProfileModal(false);
  };

  const closeModal = () => {
    setShowProfileModal(false);
    setPreviewPic(null);
  };

  return (
    <html lang="en">
      <head>
        <title>Actual Ice Mineral Company - Enterprise Water Management</title>
        <meta name="description" content="Production water delivery management & BI platform" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between shrink-0 shadow-xl">
          <div>
            {/* BRAND HEADER */}
            <div className="p-4 border-b border-slate-800 flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
                <img
                  src="/images/company-logo.jpg"
                  alt="Actual Ice Mineral Co."
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="overflow-hidden">
                <h1 className="font-bold text-sm tracking-tight text-white leading-tight truncate">Actual Ice Mineral Co.</h1>
                <p className="text-[10px] text-sky-400 font-semibold tracking-wide">KWESIMINTSIM PLANT</p>
              </div>
            </div>

            {/* BRANCH SELECTOR */}
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/40">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Active Branch
              </label>
              <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <Building2 className="w-4 h-4 text-sky-400 shrink-0" />
                <select 
                  value={activeBranch} 
                  onChange={(e) => setActiveBranch(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none w-full cursor-pointer font-medium"
                >
                  <option value="AIM-HQ" className="bg-slate-900 text-white">Kwesimintsim Highway (Main Plant)</option>
                  <option value="AIM-DEPOT" className="bg-slate-900 text-white">Market Circle Depot (Takoradi)</option>
                </select>
              </div>
            </div>

            {/* NAVIGATION LINKS */}
            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      item.highlight
                        ? 'bg-gradient-to-r from-sky-600/30 to-indigo-600/30 text-sky-300 border border-sky-500/30 hover:bg-sky-600/40'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`w-4 h-4 ${item.highlight ? 'text-sky-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="bg-sky-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {item.highlight && (
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                    )}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* USER FOOTER */}
          <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/60">
            {/* Simple Mode Toggle */}
            <button
              onClick={() => setSimpleMode(!simpleMode)}
              className="w-full flex items-center justify-between px-3 py-2 bg-slate-800/80 hover:bg-slate-800 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <div className="flex items-center space-x-2">
                <span>👨‍💼 Dad's Simple Mode</span>
              </div>
              {simpleMode ? (
                <ToggleRight className="w-5 h-5 text-emerald-400" />
              ) : (
                <ToggleLeft className="w-5 h-5 text-slate-500" />
              )}
            </button>

            {/* Profile — click to manage */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="w-full flex items-center space-x-3 pt-1 group text-left"
              title="Manage profile picture"
            >
              <div className="relative shrink-0">
                <img
                  src={profilePic}
                  alt="Actual Man"
                  className="w-9 h-9 rounded-full object-cover shadow object-top ring-2 ring-transparent group-hover:ring-sky-500 transition"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-slate-700 group-hover:bg-sky-500 border border-slate-900 rounded-full flex items-center justify-center transition">
                  <Camera className="w-2.5 h-2.5 text-slate-300 group-hover:text-white" />
                </span>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-slate-100 truncate">Actual Man</p>
                <p className="text-xs text-slate-400 truncate">Super Admin Owner</p>
              </div>
            </button>
          </div>
        </aside>

        {/* MAIN APPLICATION VIEWPORT */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* TOP HEADER */}
          <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
            <div className="flex items-center space-x-3">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                System Live: Bottling & Dispatch Operations Operational
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-sky-500 rounded-full"></span>
              </button>
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800">
                  {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <p className="text-[11px] text-slate-500">Takoradi, Western Region (GMT)</p>
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>

        {/* ── ADMIN PROFILE PICTURE MODAL ── */}
        {showProfileModal && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && closeModal()}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              {/* Modal header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Profile Picture</h2>
                  <p className="text-xs text-slate-500">Update Actual Man's display photo</p>
                </div>
                <button
                  onClick={closeModal}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Current / preview */}
              <div className="p-5 flex flex-col items-center gap-4">
                <div className="relative">
                  <img
                    src={previewPic ?? profilePic}
                    alt="Profile preview"
                    className="w-28 h-28 rounded-full object-cover object-top shadow-lg ring-4 ring-sky-100"
                  />
                  {previewPic && (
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
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                    dragOver ? 'border-sky-400 bg-sky-50' : 'border-slate-200 hover:border-sky-400 hover:bg-sky-50/50'
                  }`}
                >
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Click to upload or drag & drop</p>
                  <p className="text-xs text-slate-400 mt-0.5">PNG, JPG, WEBP — max 10 MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between px-5 pb-5 gap-3">
                <button
                  onClick={handleRemove}
                  className="flex items-center space-x-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold px-3 py-2 rounded-lg hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset to Default</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!previewPic}
                    className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
                      saved
                        ? 'bg-emerald-500 text-white'
                        : previewPic
                        ? 'bg-sky-600 hover:bg-sky-500 text-white shadow'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {saved ? (
                      <><CheckCircle className="w-3.5 h-3.5" /> Saved!</>
                    ) : (
                      <>Save Photo</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </body>
    </html>
  );
}

