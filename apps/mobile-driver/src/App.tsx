import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  Navigation, 
  RotateCcw, 
  DollarSign, 
  Camera, 
  PenTool, 
  Clock, 
  PackageCheck,
  AlertCircle
} from 'lucide-react';

interface DeliveryStop {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  landmark: string;
  items: string;
  fullBottlesToDeliver: number;
  emptyBottlesToCollect: number;
  amountToCollect: number;
  paymentMethod: string;
  status: 'PENDING' | 'ARRIVED' | 'COMPLETED';
}

export default function DriverMobileApp() {
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [stops, setStops] = useState<DeliveryStop[]>([
    {
      id: 'ord-101',
      orderNumber: 'AIM-202608-10023',
      customerName: 'Grace Addo',
      customerPhone: '+233 55 333 3333',
      address: 'Plot 12, Anaji Estate Extension, Takoradi',
      landmark: 'Near Anaji Chochoe Junction, green gate with white pillars',
      items: '3x 5-Gallon Dispenser Water',
      fullBottlesToDeliver: 3,
      emptyBottlesToCollect: 3,
      amountToCollect: 0.00, // Prepaid via MoMo
      paymentMethod: 'Prepaid (MTN MoMo)',
      status: 'ARRIVED',
    },
    {
      id: 'ord-102',
      orderNumber: 'AIM-202608-10024',
      customerName: 'Western Logistics Ltd',
      customerPhone: '+233 50 444 4444',
      address: 'Harbour Commercial Complex, Takoradi Port Gate 3',
      landmark: 'Directly opposite Takoradi Port Gate 3',
      items: '10x 5-Gallon Dispenser Water',
      fullBottlesToDeliver: 10,
      emptyBottlesToCollect: 10,
      amountToCollect: 210.00,
      paymentMethod: 'Corporate Invoice Account',
      status: 'PENDING',
    },
  ]);

  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [collectedBottlesCount, setCollectedBottlesCount] = useState(3);
  const [hasSignature, setHasSignature] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);

  const activeStop = stops[activeStopIndex];

  const handleCompleteDelivery = () => {
    if (!activeStop) return;

    setStops((prev) =>
      prev.map((s, i) => (i === activeStopIndex ? { ...s, status: 'COMPLETED' } : s))
    );

    alert(`✅ Delivery for ${activeStop.customerName} successfully completed! Empty bottles verified: ${collectedBottlesCount}`);
    
    if (activeStopIndex < stops.length - 1) {
      setActiveStopIndex(activeStopIndex + 1);
      setHasSignature(false);
      setHasPhoto(false);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans shadow-2xl border-x border-slate-800">
      {/* DRIVER APP HEADER */}
      <header className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white">Kwame Asante</h1>
            <p className="text-[11px] text-sky-400 font-mono">Van: WR-2841-22 (Kwesimintsim - Anaji)</p>
          </div>
        </div>

        {/* SHIFT STATUS SWITCH */}
        <button
          onClick={() => setIsOnDuty(!isOnDuty)}
          className={`text-xs font-bold px-3 py-1.5 rounded-full border transition ${
            isOnDuty
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
          }`}
        >
          {isOnDuty ? '🟢 On Shift' : '🔴 Off Duty'}
        </button>
      </header>

      {/* BODY CONTENT */}
      <main className="flex-1 p-4 space-y-4 overflow-y-auto">
        {/* RUN PROGRESS BAR */}
        <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Stop {activeStopIndex + 1} of {stops.length}
          </span>
          <span className="text-sky-400 font-bold">
            {stops.filter((s) => s.status === 'COMPLETED').length} Delivered
          </span>
        </div>

        {activeStop && activeStop.status !== 'COMPLETED' ? (
          <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700 space-y-5 shadow-xl">
            {/* DESTINATION BANNER */}
            <div>
              <span className="text-[10px] font-mono font-bold bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded">
                {activeStop.orderNumber}
              </span>
              <h2 className="text-xl font-bold text-white mt-2">{activeStop.customerName}</h2>
              <div className="flex items-start space-x-2 text-xs text-slate-300 mt-1">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-200">{activeStop.address}</p>
                  <p className="text-amber-300 text-xs mt-0.5 italic">Landmark: "{activeStop.landmark}"</p>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS: NAVIGATION & CALL */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(activeStop.address)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-3 rounded-xl shadow"
              >
                <Navigation className="w-4 h-4" />
                <span>Google Maps</span>
              </a>

              <a
                href={`tel:${activeStop.customerPhone}`}
                className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow"
              >
                <Phone className="w-4 h-4" />
                <span>Call Customer</span>
              </a>
            </div>

            {/* FULL BOTTLES TO DELIVER */}
            <div className="p-3.5 bg-slate-900/80 rounded-2xl border border-slate-700 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Deliver to Customer:</span>
              <p className="font-bold text-sm text-sky-300">📦 {activeStop.items}</p>
            </div>

            {/* EMPTY BOTTLE RETURN CHECKER */}
            <div className="p-4 bg-amber-950/40 border border-amber-500/30 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-200 flex items-center space-x-1.5">
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>Collect Empty 5-Gallon Bottles:</span>
                </span>
                <span className="text-xs font-mono font-bold text-amber-300">
                  Target: {activeStop.emptyBottlesToCollect}
                </span>
              </div>

              <div className="flex items-center justify-between bg-slate-900/90 p-2 rounded-xl border border-amber-500/20">
                <span className="text-xs text-slate-300">Bottles Loaded into Van Bed:</span>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setCollectedBottlesCount(Math.max(0, collectedBottlesCount - 1))}
                    className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="font-black text-sm text-amber-400 w-4 text-center">
                    {collectedBottlesCount}
                  </span>
                  <button
                    onClick={() => setCollectedBottlesCount(collectedBottlesCount + 1)}
                    className="w-7 h-7 rounded-lg bg-amber-600 text-white font-bold flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* PAYMENT STATUS */}
            <div className="flex items-center justify-between p-3.5 bg-slate-900/80 rounded-2xl border border-slate-700 text-xs">
              <span className="text-slate-400">Payment:</span>
              <span className="font-bold text-emerald-400">{activeStop.paymentMethod}</span>
            </div>

            {/* PROOF OF DELIVERY CAPTURE */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setHasPhoto(!hasPhoto)}
                className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  hasPhoto
                    ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{hasPhoto ? 'Photo Taken ✓' : 'Take Photo'}</span>
              </button>

              <button
                onClick={() => setHasSignature(!hasSignature)}
                className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                  hasSignature
                    ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>{hasSignature ? 'Signed ✓' : 'Customer Sign'}</span>
              </button>
            </div>

            {/* CONFIRM DELIVERY BUTTON */}
            <button
              onClick={handleCompleteDelivery}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm py-4 rounded-2xl shadow-xl transition flex items-center justify-center space-x-2"
            >
              <PackageCheck className="w-5 h-5" />
              <span>Confirm Delivery & Next Stop</span>
            </button>
          </div>
        ) : (
          <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-xl font-bold text-white">All Scheduled Deliveries Completed!</h3>
            <p className="text-xs text-slate-400">
              Great work Kwame! Please return to the central bottling plant to unload collected empty containers and remit any cash collected to the dispatcher.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
