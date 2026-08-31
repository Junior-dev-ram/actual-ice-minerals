'use client';

import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  TrendingUp, 
  MapPin, 
  Users, 
  Lightbulb, 
  FileText, 
  Volume2,
  Share2,
  CheckCircle2,
  BarChart3
} from 'lucide-react';

interface AiQueryHistory {
  query: string;
  response: string;
  chartData?: Array<{ name: string; value: number }>;
  insights: string[];
  timestamp: string;
}

export default function AiStudioPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState<AiQueryHistory[]>([
    {
      query: 'What was our net profit and profit margin for this month?',
      response:
        'For August 2026, Actual Ice Minerals generated **GHS 7,506.00 in gross revenue**. After factoring in COGS (GHS 2,852.00) and Operating Expenses (GHS 2,000.00 for fuel, power, and repairs), your **Net Profit is GHS 2,654.00**, representing a strong **35% Net Profit Margin**.',
      chartData: [
        { name: 'Revenue', value: 7506 },
        { name: 'COGS', value: 2852 },
        { name: 'Operating Expenses', value: 2000 },
        { name: 'Net Profit', value: 2654 },
      ],
      insights: [
        'Net profit is up 18% compared to the prior month due to increased commercial office orders in Ridge.',
        'Diesel fuel is your largest operating variable cost. Dispatch batching by zone saves approximately GHS 320/month.',
      ],
      timestamp: 'Today at 08:30 AM',
    },
  ]);

  const quickPrompts = [
    { label: '📊 Net Profit Analysis', text: 'What was our net profit this month and where are our highest costs?' },
    { label: '🗺️ Highest Demand Zones', text: 'Which zone has the highest order demand and fastest delivery time?' },
    { label: '👥 Inactive Customers', text: 'Show me customers who haven’t ordered water in the last 14 days' },
    { label: '🔮 Next Week Demand Prediction', text: 'Predict next week’s 5-gallon water bottle demand based on current order velocity' },
  ];

  const handleAsk = (customText?: string) => {
    const q = customText || query;
    if (!q) return;

    setLoading(true);

    setTimeout(() => {
      let mockRes: AiQueryHistory;

      if (q.toLowerCase().includes('zone') || q.toLowerCase().includes('demand')) {
        mockRes = {
          query: q,
          response:
            '**Zone A (Ridge & Central Business District)** generates **65% of total order volume**, primarily during morning office refills (08:00 - 11:00 AM). **Zone B (Airport Residential & Cantonments)** generates the highest revenue per delivery (GHS 76.00 average).',
          chartData: [
            { name: 'Zone A (Ridge / CBD)', value: 65 },
            { name: 'Zone B (Airport / Cantonments)', value: 25 },
            { name: 'Zone C (East Legon)', value: 10 },
          ],
          insights: [
            'Dedicate Delivery Van GW-4582-22 exclusively to Zone A commercial refills between 8:00 AM and 11:30 AM.',
            'Deploy the Tricycle for rapid single-bottle residential drop-offs in Cantonments.',
          ],
          timestamp: 'Just now',
        };
      } else if (q.toLowerCase().includes('inactive') || q.toLowerCase().includes('customer')) {
        mockRes = {
          query: q,
          response:
            'There are **3 customer accounts** that usually order weekly but haven’t placed an order in the last 14 days:\n1. **Dr. Samuel Mensah** (Clinic - Airport Residential)\n2. **Starline Logistics** (Osu)\n3. **Emmanuel Darko** (Ridge Residence)',
          chartData: [
            { name: 'Regular Weekly (Active)', value: 42 },
            { name: 'Overdue Refill (7-14 Days)', value: 6 },
            { name: 'At-Risk (>14 Days)', value: 3 },
          ],
          insights: [
            'Trigger an automated 1-click WhatsApp refill reminder to Dr. Samuel Mensah.',
            'Send an automated discount voucher (Free delivery on next 2 bottles) to win back dormant accounts.',
          ],
          timestamp: 'Just now',
        };
      } else {
        mockRes = {
          query: q,
          response:
            'Based on current consumption rates, Actual Ice Minerals will require **1,250 full 5-gallon bottles** and **400 sachet water bags** next week. Current plant inventory stands at 615 units, requiring 2 scheduled bottling batches on Tuesday and Thursday.',
          chartData: [
            { name: 'Projected Demand', value: 1250 },
            { name: 'Current Stock', value: 615 },
            { name: 'Bottling Target', value: 635 },
          ],
          insights: [
            'Order 1,000 safety shrink seal caps from supplier before Wednesday.',
            'Ensure vehicle tires and maintenance checkup for Van GW-4582-22 prior to Thursday run.',
          ],
          timestamp: 'Just now',
        };
      }

      setHistory([mockRes, ...history]);
      setQuery('');
      setLoading(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl border border-indigo-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-500 text-white shadow">
              <Bot className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
              Autonomous BI Analyst
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Actual Man's AI Business Assistant</h2>
          <p className="text-sm text-indigo-200">
            Ask any question in plain English about your water delivery company's profits, inventory, drivers, or customers.
          </p>
        </div>

        <button
          onClick={() => alert("WhatsApp Daily Brief sent to Actual Man's phone: '+233 24 000 0001'")}
          className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-4 py-3 rounded-2xl transition shadow-lg shrink-0 self-start md:self-auto"
        >
          <Share2 className="w-4 h-4" />
          <span>Send Morning Brief to Dad's WhatsApp</span>
        </button>
      </div>

      {/* NATURAL LANGUAGE QUERY INPUT BAR */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
        <div className="flex items-center space-x-3">
          <div className="relative flex-1">
            <Sparkles className="w-5 h-5 text-indigo-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Ask anything: e.g. 'What was our net profit?' or 'Predict next week demand'..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
            />
          </div>
          <button
            disabled={loading}
            onClick={() => handleAsk()}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow disabled:opacity-50"
          >
            <span>{loading ? 'Analyzing...' : 'Ask AI'}</span>
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* QUICK PROMPT CHIPS */}
        <div className="flex flex-wrap gap-2 pt-1">
          {quickPrompts.map((p) => (
            <button
              key={p.label}
              onClick={() => handleAsk(p.text)}
              className="text-xs font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI RESPONSES & VISUALIZATIONS */}
      <div className="space-y-6">
        {history.map((item, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 space-y-6"
          >
            {/* USER INQUIRY BANNER */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  KD
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-900">"{item.query}"</p>
                  <p className="text-[11px] text-slate-400">{item.timestamp}</p>
                </div>
              </div>
              <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-200 flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>Verified SQL Intelligence</span>
              </span>
            </div>

            {/* AI NATURAL LANGUAGE SYNTHESIS */}
            <div className="text-sm text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 whitespace-pre-line">
              {item.response}
            </div>

            {/* DYNAMIC VISUALIZATION BAR */}
            {item.chartData && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wide">
                    Live Data Visualization
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {item.chartData.map((d) => (
                    <div
                      key={d.name}
                      className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-center"
                    >
                      <p className="text-xs font-semibold text-slate-500 truncate">{d.name}</p>
                      <p className="text-xl font-black text-indigo-950 mt-1">
                        {d.value >= 100 ? `GHS ${d.value.toLocaleString()}` : `${d.value}%`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ACTIONABLE OWNER RECOMMENDATIONS */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center space-x-2 text-emerald-950 font-bold text-xs uppercase tracking-wide">
                <Lightbulb className="w-4 h-4 text-emerald-600" />
                <span>Actionable Recommendations for Actual Man</span>
              </div>
              <ul className="space-y-1.5 text-xs text-emerald-900">
                {item.insights.map((ins, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{ins}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
