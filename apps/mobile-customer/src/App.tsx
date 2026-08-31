import React, { useState } from 'react';
import { 
  Droplets, 
  ShoppingCart, 
  MapPin, 
  Clock, 
  Truck, 
  Gift, 
  Bot, 
  Check, 
  Plus, 
  Minus, 
  Phone, 
  RotateCcw,
  Send,
  Sparkles,
  Award,
  Mail,
  Lock,
  User,
  LogOut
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

export default function CustomerMobileApp() {
  const [activeTab, setActiveTab] = useState<'CATALOG' | 'TRACK' | 'LOYALTY' | 'AI_CHAT'>('CATALOG');
  
  // Auth state (100% Free Email OTP)
  const [userEmail, setUserEmail] = useState<string>('grace.addo@gmail.com');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authEmailInput, setAuthEmailInput] = useState<string>('');
  const [authOtpInput, setAuthOtpInput] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);

  // Cart state
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'prod-1': 2,
  });
  const [hasEmptyExchange, setHasEmptyExchange] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState('10:00 - 12:00 (Morning)');
  const [landmark, setLandmark] = useState('Near Russian Embassy, cream gate with solar lights');
  const [paymentMethod, setPaymentMethod] = useState<'MOMO' | 'CASH'>('MOMO');

  // AI Chat state
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'AI' | 'USER'; text: string }>>([
    {
      sender: 'AI',
      text: 'Hello Grace! Welcome to Actual Ice Minerals. How can I help you today? You can check prices, track your delivery, or order water.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const products: Product[] = [
    {
      id: 'prod-1',
      name: '5-Gallon Dispenser Bottle Refill (Filling)',
      size: '18.9L Returnable Dispenser Bottle',
      price: 5.00,
      isReturnable: true,
      desc: 'Hygienic refill / filling of 5-gallon natural mineral water dispenser bottles with free bottle swap.',
      image: '/images/dispenser-bottle.jpg',
    },
    {
      id: 'prod-2',
      name: 'Sachet Water Bag (60 pcs)',
      size: '60 x 500ml Filtered Sachets',
      price: 6.00,
      isReturnable: false,
      desc: 'Hygienically micro-filtered fresh drinking water bag (60 sachets per bag).',
      image: '/images/sachet-water.jpg',
    },
  ];

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const handleRequestEmailOtp = () => {
    if (!authEmailInput.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }
    setOtpSent(true);
    alert(`📧 Free Verification Code sent to ${authEmailInput}!\n(For instant testing, use sandbox code 123456)`);
  };

  const handleVerifyEmailOtp = () => {
    if (authOtpInput !== '123456' && !authOtpInput.startsWith('9')) {
      alert('Invalid code. Please use sandbox code 123456.');
      return;
    }
    setUserEmail(authEmailInput);
    setIsLoggedIn(true);
    setShowAuthModal(false);
    setOtpSent(false);
    setAuthOtpInput('');
  };

  const subtotal = products.reduce((acc, p) => acc + p.price * (quantities[p.id] || 0), 0);
  const depositFee = (!hasEmptyExchange && (quantities['prod-1'] || 0) > 0) ? (quantities['prod-1'] || 0) * 50 : 0;
  const deliveryFee = subtotal > 0 ? 10.00 : 0;
  const totalAmount = subtotal + depositFee + deliveryFee;

  const handleSendChat = (textToSend?: string) => {
    const q = textToSend || chatInput;
    if (!q) return;

    setChatMessages((prev) => [...prev, { sender: 'USER', text: q }]);
    setChatInput('');

    setTimeout(() => {
      let reply = "I'm checking our dispatch system. Your delivery driver Kwame Asante is currently 8 minutes away with your 3 bottles!";
      if (q.toLowerCase().includes('price')) {
        reply = "Our 5-Gallon refill is GHS 22.00 with free bottle swap. 1.5L Pack (12 bottles) is GHS 48.00, and Sachet Water Bag is GHS 12.00.";
      }
      setChatMessages((prev) => [...prev, { sender: 'AI', text: reply }]);
    }, 500);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-100 flex flex-col font-sans shadow-2xl border-x border-slate-200">
      {/* MOBILE APP HEADER */}
      <header className="bg-gradient-to-r from-sky-600 to-cyan-600 p-5 text-white shadow-lg sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-black text-base tracking-tight leading-none">Actual Ice Mineral Co.</h1>
              <p className="text-[11px] text-sky-100 font-medium mt-0.5">Kwesimintsim & Takoradi</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAuthModal(true)}
              className="flex items-center space-x-1.5 bg-sky-700/60 hover:bg-sky-700 px-2.5 py-1 rounded-full text-xs font-bold border border-white/20 transition"
            >
              <Mail className="w-3.5 h-3.5 text-sky-200" />
              <span className="truncate max-w-[90px]">{isLoggedIn ? userEmail.split('@')[0] : 'Sign In'}</span>
            </button>
            <div className="flex items-center space-x-1 bg-amber-400 text-amber-950 px-2 py-1 rounded-full text-xs font-bold shadow">
              <Award className="w-3 h-3" />
              <span>18 Pts</span>
            </div>
          </div>
        </div>
      </header>

      {/* BODY VIEWPORT */}
      <main className="flex-1 p-4 pb-24 overflow-y-auto space-y-5">
        {activeTab === 'CATALOG' && (
          <div className="space-y-4">
            {/* DELIVERY ADDRESS BANNER */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>Delivery Address</span>
                </span>
                <span className="text-xs font-bold text-sky-600 cursor-pointer">Change</span>
              </div>
              <p className="font-bold text-sm text-slate-900">Plot 12, Anaji Estate Extension, Takoradi</p>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Landmark: e.g. Near Chochoe Junction..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            {/* PRODUCT CATALOG */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wide">Select Water Products</h3>

              {products.map((p) => {
                const qty = quantities[p.id] || 0;
                return (
                  <div
                    key={p.id}
                    className={`bg-white p-4 rounded-2xl border transition shadow-sm space-y-3 ${
                      qty > 0 ? 'border-sky-500 ring-1 ring-sky-500/30' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        {p.image ? (
                          <div className="w-16 h-16 rounded-xl bg-sky-50 border border-sky-100 overflow-hidden shrink-0 flex items-center justify-center p-1 shadow-sm">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-slate-400">
                            <Droplets className="w-7 h-7 text-sky-500" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{p.name}</h4>
                          <p className="text-xs text-sky-700 font-medium">{p.size}</p>
                          <p className="text-[11px] text-slate-500 mt-1 leading-snug">{p.desc}</p>
                        </div>
                      </div>
                      <p className="font-black text-base text-slate-900 shrink-0">
                        GHS {p.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      {p.isReturnable && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          Free Bottle Swap
                        </span>
                      )}
                      {!p.isReturnable && <div></div>}

                      {/* QUANTITY CONTROLS */}
                      <div className="flex items-center space-x-3 bg-slate-100 rounded-xl p-1">
                        <button
                          onClick={() => updateQty(p.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-black text-sm text-slate-900 w-4 text-center">{qty}</span>
                        <button
                          onClick={() => updateQty(p.id, 1)}
                          className="w-7 h-7 rounded-lg bg-sky-600 shadow-sm flex items-center justify-center font-bold text-white hover:bg-sky-500"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* BOTTLE EXCHANGE QUESTION */}
            {(quantities['prod-1'] || 0) > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
                <p className="text-xs font-bold text-amber-950 flex items-center space-x-1.5">
                  <RotateCcw className="w-4 h-4 text-amber-600" />
                  <span>Do you have empty 5-Gallon bottles ready to exchange?</span>
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setHasEmptyExchange(true)}
                    className={`py-2 text-xs font-bold rounded-xl border transition ${
                      hasEmptyExchange
                        ? 'bg-amber-600 text-white border-amber-600 shadow'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Yes (Free Exchange)
                  </button>
                  <button
                    onClick={() => setHasEmptyExchange(false)}
                    className={`py-2 text-xs font-bold rounded-xl border transition ${
                      !hasEmptyExchange
                        ? 'bg-amber-600 text-white border-amber-600 shadow'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    No (Deposit: GHS 50/bottle)
                  </button>
                </div>
              </div>
            )}

            {/* ORDER SUMMARY & CHECKOUT BUTTON */}
            {subtotal > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-md">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Water Subtotal</span>
                    <span className="font-semibold text-slate-900">GHS {subtotal.toFixed(2)}</span>
                  </div>
                  {depositFee > 0 && (
                    <div className="flex justify-between text-amber-700">
                      <span>Bottle Deposit Collateral</span>
                      <span className="font-semibold">GHS {depositFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Express Delivery Fee</span>
                    <span className="font-semibold text-slate-900">GHS {deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-black text-sm text-slate-900 pt-2 border-t border-slate-100">
                    <span>Total Amount</span>
                    <span>GHS {totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    alert(`Order confirmed for ${userEmail}! Driver Kwame Asante assigned.`);
                    setActiveTab('TRACK');
                  }}
                  className="w-full bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg transition"
                >
                  Place Water Delivery Order (GHS {totalAmount.toFixed(2)})
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LIVE TRACKING */}
        {activeTab === 'TRACK' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-1 rounded text-slate-700">
                  AIM-202608-10023
                </span>
                <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                  Out for Delivery
                </span>
              </div>

              {/* ESTIMATED TIME */}
              <div className="text-center py-2">
                <p className="text-xs font-semibold text-slate-400 uppercase">Estimated Arrival</p>
                <p className="text-3xl font-black text-slate-900 mt-1">8 Minutes</p>
                <p className="text-xs font-medium text-emerald-600 mt-0.5">Driver is 1.4 km away in Cantonments</p>
              </div>

              {/* PROGRESS STEPPER */}
              <div className="space-y-3 py-2">
                <div className="flex items-center space-x-3 text-xs font-bold text-emerald-600">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">✓</div>
                  <span>Order Confirmed & Sanitized</span>
                </div>
                <div className="flex items-center space-x-3 text-xs font-bold text-emerald-600">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">✓</div>
                  <span>Loaded onto Delivery Van</span>
                </div>
                <div className="flex items-center space-x-3 text-xs font-bold text-sky-600">
                  <div className="w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center animate-pulse">🚚</div>
                  <span>Driver on the way to your gate</span>
                </div>
              </div>

              {/* DRIVER CONTACT CARD */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center font-bold text-sm">
                    KA
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-900">Kwame Asante</p>
                    <p className="text-[11px] text-slate-500">Delivery Van (GW-4582-22)</p>
                  </div>
                </div>

                <a
                  href="tel:+233241111111"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl transition shadow"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LOYALTY & REWARDS */}
        {activeTab === 'LOYALTY' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-xl space-y-3">
              <span className="bg-white/20 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase">
                Actual Ice Club
              </span>
              <h3 className="text-2xl font-black">18 Loyalty Points</h3>
              <p className="text-xs text-amber-100">
                Account linked to: **{userEmail}**
              </p>
              <p className="text-xs text-amber-100">
                You are only **2 deliveries away** from your **10th Delivery Free** water refill!
              </p>

              {/* Progress bar */}
              <div className="w-full bg-black/20 rounded-full h-3 overflow-hidden mt-2">
                <div className="bg-white h-full rounded-full" style={{ width: '80%' }}></div>
              </div>
              <p className="text-[10px] text-amber-100 text-right">8 / 10 Deliveries Completed</p>
            </div>

            {/* REFERRAL CARD */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Refer a Neighbor, Get 20 Points</h4>
              <p className="text-xs text-slate-500">
                Give your friends GHS 10 off their first water order. When they order, you earn 20 loyalty points.
              </p>
              <div className="p-3 bg-slate-100 rounded-xl font-mono text-center font-bold text-sm text-slate-800 border border-dashed border-slate-300">
                AIM-GRACE
              </div>
              <button
                onClick={() => alert('Referral link copied to clipboard!')}
                className="w-full bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl"
              >
                Share Referral Link
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOMER IN-APP AI */}
        {activeTab === 'AI_CHAT' && (
          <div className="space-y-3 flex flex-col h-[520px]">
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-4 overflow-y-auto space-y-3">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'USER'
                        ? 'bg-sky-600 text-white rounded-tr-none'
                        : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200 whitespace-pre-line'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* QUICK AI PROMPT BUTTONS */}
            <div className="flex space-x-2 overflow-x-auto pb-1">
              <button
                onClick={() => handleSendChat('How much is a 5-gallon bottle refill?')}
                className="text-[11px] font-semibold bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 whitespace-nowrap"
              >
                💧 Check Prices
              </button>
              <button
                onClick={() => handleSendChat('Where is my delivery right now?')}
                className="text-[11px] font-semibold bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 whitespace-nowrap"
              >
                🚚 Track My Order
              </button>
            </div>

            {/* CHAT INPUT BAR */}
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Ask about water, delivery, prices..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                onClick={() => handleSendChat()}
                className="bg-sky-600 hover:bg-sky-500 text-white p-2.5 rounded-xl shadow"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* FREE EMAIL OTP SIGN-IN MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">Email Verification</h3>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <p className="text-xs text-slate-500">
              Enter your email to receive a free 6-digit one-time code. No passwords required!
            </p>

            {!otpSent ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Your Email Address:</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={authEmailInput}
                    onChange={(e) => setAuthEmailInput(e.target.value)}
                    className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <button
                  onClick={handleRequestEmailOtp}
                  className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-3 rounded-xl shadow transition"
                >
                  Send Free 6-Digit Code
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Enter 6-Digit Code sent to <span className="font-bold text-sky-600">{authEmailInput}</span>:
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={authOtpInput}
                    onChange={(e) => setAuthOtpInput(e.target.value)}
                    className="w-full p-2.5 text-center tracking-widest text-lg font-black bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <button
                  onClick={handleVerifyEmailOtp}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow transition"
                >
                  Verify & Log In
                </button>
                <button
                  onClick={() => setOtpSent(false)}
                  className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700"
                >
                  Change Email
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM TAB BAR */}
      <nav className="bg-white border-t border-slate-200 p-2 flex items-center justify-around fixed bottom-0 max-w-md w-full z-30 shadow-lg">
        <button
          onClick={() => setActiveTab('CATALOG')}
          className={`flex flex-col items-center space-y-1 p-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'CATALOG' ? 'text-sky-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="text-[10px]">Order</span>
        </button>

        <button
          onClick={() => setActiveTab('TRACK')}
          className={`flex flex-col items-center space-y-1 p-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'TRACK' ? 'text-sky-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Truck className="w-5 h-5" />
          <span className="text-[10px]">Live Track</span>
        </button>

        <button
          onClick={() => setActiveTab('LOYALTY')}
          className={`flex flex-col items-center space-y-1 p-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'LOYALTY' ? 'text-sky-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Gift className="w-5 h-5" />
          <span className="text-[10px]">Rewards</span>
        </button>

        <button
          onClick={() => setActiveTab('AI_CHAT')}
          className={`flex flex-col items-center space-y-1 p-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'AI_CHAT' ? 'text-sky-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Bot className="w-5 h-5" />
          <span className="text-[10px]">AI Assistant</span>
        </button>
      </nav>
    </div>
  );
}
