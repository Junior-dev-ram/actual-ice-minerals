'use client';

import React, { useState } from 'react';

type Message = {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  chartType?: 'bar' | 'pie' | 'metric_card' | 'none';
  chartData?: any[];
  actionableInsights?: string[];
  timestamp: string;
};

interface AdminAIAssistantProps {
  token: string;
  userName?: string;
}

const QUICK_PROMPTS = [
  'What is our net profit and expense breakdown this month?',
  'Show me low stock and inventory reorder alerts',
  'Which delivery zone has the highest customer demand?',
  'Which customers are overdue for a 7-day water refill?',
  'Summarize today’s plant operations and revenue',
];

export const AdminAIAssistant: React.FC<AdminAIAssistantProps> = ({ token, userName = 'Admin' }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `👋 Hello **${userName}**! I am **Actual Ice Assistance** for Actual Ice Mineral Company.\n\nI monitor your live Kwesimintsim plant telemetry, courier dispatch routes, factory stock on hand, and financial ledgers. Ask me anything or select a prompt below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendQuery = async (queryText: string) => {
    const cleanText = queryText.trim();
    if (!cleanText || loading) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: cleanText }),
      });

      const data = await res.json();
      if (data.success) {
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          text: data.answerMarkdown || 'No answer generated.',
          chartType: data.chartType,
          chartData: data.chartData,
          actionableInsights: data.actionableInsights,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai_err_${Date.now()}`,
            sender: 'ai',
            text: `⚠️ **Error**: ${data.error || 'Failed to process query.'}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          sender: 'ai',
          text: '⚠️ **Network Error**: Unable to reach AI Operations engine.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Banner */}
      <div className="glass-card" style={{
        padding: '1.75rem',
        background: 'linear-gradient(135deg, rgba(10, 61, 98, 0.95) 0%, rgba(2, 132, 199, 0.9) 100%)',
        color: '#FFFFFF',
        borderRadius: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <span style={{
              background: '#D4AF37',
              color: '#0A3D62',
              fontWeight: 800,
              fontSize: '0.75rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '999px',
              textTransform: 'uppercase',
            }}>
              ✨ Actual Ice Assistance
            </span>
            <span style={{ fontSize: '0.85rem', color: '#E0F2FE' }}>
              Real-time Business & Operations Insights
            </span>
          </div>
          <h2 style={{ fontSize: '1.75rem', margin: 0, color: '#FFFFFF' }}>
            Actual Ice Assistance
          </h2>
          <p style={{ margin: '0.35rem 0 0', color: '#BAE6FD', fontSize: '0.9rem' }}>
            Ask in plain English about plant revenue, courier zones, warehouse restocking, or customer refill schedules
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="btn btn-gold btn-sm"
          style={{ fontWeight: 700 }}
        >
          🖨️ Print AI Briefing
        </button>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
          💡 Recommended Quick Prompts:
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendQuery(prompt)}
              disabled={loading}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '999px',
                padding: '0.45rem 1rem',
                fontSize: '0.82rem',
                color: 'var(--primary)',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0284C7';
                e.currentTarget.style.color = '#0284C7';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#CBD5E1';
                e.currentTarget.style.color = 'var(--primary)';
              }}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Conversation Feed */}
      <div className="glass-card" style={{
        padding: '1.75rem',
        minHeight: '420px',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        background: '#FFFFFF',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto', maxHeight: '550px', paddingRight: '0.5rem' }}>
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '100%',
                }}
              >
                {/* Sender badge & time */}
                <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem', display: 'flex', gap: '0.4rem' }}>
                  <span>{isUser ? '👤 You' : '🤖 Actual Ice Assistance'}</span>
                  <span>•</span>
                  <span>{m.timestamp}</span>
                </div>

                {/* Message Bubble */}
                <div
                  style={{
                    background: isUser ? 'var(--primary)' : '#F8FAFC',
                    color: isUser ? '#FFFFFF' : '#1E293B',
                    padding: '1.25rem 1.5rem',
                    borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                    border: isUser ? 'none' : '1px solid #E2E8F0',
                    maxWidth: '85%',
                    lineHeight: 1.6,
                    fontSize: '0.92rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  }}
                >
                  <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

                  {/* Render Visual Charts if returned */}
                  {m.chartType === 'bar' && m.chartData && (
                    <div style={{ marginTop: '1.25rem', background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                        📊 Financial Flow Breakdown:
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {m.chartData.map((item: any, i: number) => {
                          const maxVal = Math.max(...m.chartData!.map((d: any) => d.value), 1);
                          const pct = Math.max(5, (item.value / maxVal) * 100);
                          return (
                            <div key={i}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                                <span style={{ fontWeight: 600, color: '#334155' }}>{item.name}</span>
                                <span style={{ fontWeight: 800, color: item.name.includes('Profit') ? '#059669' : '#0284C7' }}>
                                  GH₵ {Number(item.value).toFixed(2)}
                                </span>
                              </div>
                              <div style={{ width: '100%', height: '8px', background: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                                <div style={{
                                  width: `${pct}%`,
                                  height: '100%',
                                  background: item.name.includes('Profit') ? '#10B981' : item.name.includes('Expenses') ? '#EF4444' : '#0284C7',
                                  borderRadius: '999px',
                                }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {m.chartType === 'metric_card' && m.chartData && (
                    <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
                      {m.chartData.map((item: any, i: number) => (
                        <div key={i} style={{ background: '#FFFFFF', padding: '0.85rem', borderRadius: '8px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.2rem' }}>
                            {item.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {m.chartType === 'pie' && m.chartData && (
                    <div style={{ marginTop: '1rem', background: '#FFFFFF', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
                        🗺️ Zone Distribution:
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {m.chartData.map((item: any, i: number) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.2rem 0', borderBottom: '1px solid #F1F5F9' }}>
                            <span style={{ color: '#334155', fontWeight: 600 }}>{item.name}</span>
                            <span style={{ fontWeight: 800, color: '#0284C7' }}>{item.value}% of orders</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actionable Insights Box */}
                  {m.actionableInsights && m.actionableInsights.length > 0 && (
                    <div style={{
                      marginTop: '1rem',
                      background: '#FEF3C7',
                      borderLeft: '4px solid #D97706',
                      padding: '0.75rem 1rem',
                      borderRadius: '0 8px 8px 0',
                      color: '#92400E',
                      fontSize: '0.85rem',
                    }}>
                      <div style={{ fontWeight: 700, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>💡 Operational Recommendations:</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                        {m.actionableInsights.map((ins, i) => (
                          <li key={i} style={{ margin: '0.2rem 0' }}>{ins}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.88rem', padding: '0.5rem' }}>
              <div style={{ animation: 'spin 1s linear infinite' }}>⚙️</div>
              Analyzing plant databases, dispatch routes, and financial ledgers...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuery(inputQuery);
          }}
          style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid #E2E8F0', paddingTop: '1rem' }}
        >
          <input
            type="text"
            placeholder="Ask anything (e.g., 'What was our net profit?', 'Show stock alerts', 'Which zone orders the most?')..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            className="input-field"
            style={{ flex: 1, padding: '0.75rem 1rem', fontSize: '0.95rem' }}
          />
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="btn btn-gold"
            style={{ fontWeight: 800, padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <span>Ask Assistance</span>
            <span>✨</span>
          </button>
        </form>
      </div>
    </div>
  );
};
