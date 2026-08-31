'use client';

import React from 'react';
import { 
  Truck, 
  MapPin, 
  Phone, 
  Star, 
  Navigation, 
  ShieldCheck, 
  Activity,
  CheckCircle2
} from 'lucide-react';

export default function FleetPage() {
  const drivers = [
    {
      id: 'drv-1',
      name: 'Kwame Asante',
      phone: '+233 24 111 1111',
      vehicle: 'Delivery Van (WR-2841-22)',
      capacity: '80 Bottles',
      status: 'ON_ROUTE',
      rating: 4.96,
      completedToday: 6,
      currentZone: 'Kwesimintsim / Anaji Zone',
      activeOrder: {
        id: 'AIM-202608-10023',
        customer: 'Grace Addo',
        destination: 'Anaji Estate Extension, Takoradi',
        eta: '8 mins away',
      },
    },
    {
      id: 'drv-2',
      name: 'Ibrahim Salifu',
      phone: '+233 24 222 2222',
      vehicle: 'Cargo Tricycle (WR-9140-23)',
      capacity: '35 Bottles',
      status: 'AVAILABLE',
      rating: 4.89,
      completedToday: 5,
      currentZone: 'Market Circle Depot',
      activeOrder: null,
    },
    {
      id: 'drv-3',
      name: 'Emmanuel Osei',
      phone: '+233 24 333 3333',
      vehicle: 'Pickup Truck (WR-7811-21)',
      capacity: '50 Bottles',
      status: 'OFF_DUTY',
      rating: 4.92,
      completedToday: 3,
      currentZone: 'Kwesimintsim Highway Plant',
      activeOrder: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Fleet Telemetry & Driver Dispatch</h2>
          <p className="text-sm text-slate-500">Live GPS tracking, route monitoring, and driver capacity</p>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold">
          <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>Live GPS Telemetry Connected</span>
        </div>
      </div>

      {/* TWO COLUMN VIEW: DRIVERS LIST + SIMULATED INTERACTIVE MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* DRIVERS LIST */}
        <div className="space-y-4">
          {drivers.map((drv) => (
            <div
              key={drv.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm">
                    {drv.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{drv.name}</h3>
                    <p className="text-xs text-slate-500">{drv.vehicle}</p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    drv.status === 'ON_ROUTE'
                      ? 'bg-sky-100 text-sky-800 animate-pulse'
                      : drv.status === 'AVAILABLE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {drv.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* STATS */}
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                <div>
                  <p className="text-slate-400 text-[10px]">Rating</p>
                  <p className="font-bold text-slate-800 flex items-center justify-center space-x-1">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{drv.rating}</span>
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Delivered</p>
                  <p className="font-bold text-slate-800">{drv.completedToday} orders</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Capacity</p>
                  <p className="font-bold text-slate-800">{drv.capacity}</p>
                </div>
              </div>

              {/* ACTIVE RUN DETAILS */}
              {drv.activeOrder ? (
                <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-100 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-sky-950">
                    <span>Active Run: {drv.activeOrder.id}</span>
                    <span className="text-sky-600 font-semibold">{drv.activeOrder.eta}</span>
                  </div>
                  <p className="text-sky-800">{drv.activeOrder.customer}</p>
                  <p className="text-slate-500 text-[11px] flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                    <span className="truncate">{drv.activeOrder.destination}</span>
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic text-center py-1">
                  {drv.status === 'AVAILABLE' ? 'Waiting at Kwesimintsim plant for next dispatch' : 'Shift completed'}
                </p>
              )}

              <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                <a
                  href={`tel:${drv.phone}`}
                  className="flex-1 flex items-center justify-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2 rounded-xl transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Driver</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* INTERACTIVE DISPATCH MAP */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[500px] border border-slate-800">
          {/* MAP HEADER */}
          <div className="flex items-center justify-between z-10">
            <div>
              <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
                Takoradi & Kwesimintsim Radar
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">Live Delivery Zones & Telemetry</h3>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>3 Drivers Active</span>
            </div>
          </div>

          {/* SIMULATED SPATIAL RADAR / MAP GRAPHIC */}
          <div className="absolute inset-0 flex items-center justify-center opacity-80 pointer-events-none">
            {/* Concentric Zone Rings */}
            <div className="w-[500px] h-[500px] rounded-full border border-sky-500/15 flex items-center justify-center">
              <div className="w-[360px] h-[360px] rounded-full border border-sky-500/25 flex items-center justify-center">
                <div className="w-[220px] h-[220px] rounded-full border border-sky-500/40 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-sky-500 shadow-lg shadow-sky-500/80 animate-ping"></div>
                </div>
              </div>
            </div>

            {/* Simulated Live Driver 1 Marker */}
            <div className="absolute top-1/3 left-1/2 -translate-x-12 -translate-y-8 bg-sky-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center space-x-1.5 border border-white/20">
              <Truck className="w-3.5 h-3.5" />
              <span>Van: Kwame (Anaji)</span>
            </div>

            {/* Simulated Live Driver 2 Marker */}
            <div className="absolute bottom-1/3 right-1/3 bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center space-x-1.5 border border-white/20">
              <Truck className="w-3.5 h-3.5" />
              <span>Tricycle: Ibrahim (Market Circle)</span>
            </div>

            {/* Bottling Plant HQ Hub Marker */}
            <div className="absolute top-1/2 left-1/3 bg-slate-800 text-amber-300 text-[11px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center space-x-1.5 border border-amber-400/40">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Main Plant: Kwesimintsim Highway (Opp. Risen Christ Church)</span>
            </div>
          </div>

          {/* MAP BOTTOM LEGEND */}
          <div className="z-10 bg-slate-950/80 backdrop-blur-md p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                <span>Active Delivery Van</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span>Cargo Tricycle</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span>Bottling Depot</span>
              </span>
            </div>

            <span className="text-slate-400">Average Transit Time: 18 mins</span>
          </div>
        </div>
      </div>
    </div>
  );
}
