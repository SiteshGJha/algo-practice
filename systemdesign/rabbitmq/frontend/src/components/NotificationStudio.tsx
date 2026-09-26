'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { Send, Zap, Shield, ShoppingBag, Gift, AlertOctagon, CheckCircle2, RotateCcw } from 'lucide-react';

interface Props {
  onSent?: (receipt: any) => void;
  activeUserId: string;
}

export default function NotificationStudio({ onSent, activeUserId }: Props) {
  const [userId, setUserId] = useState(activeUserId || 'u_1293847');
  const [templateId, setTemplateId] = useState('order_shipped_v1');
  const [channels, setChannels] = useState<string[]>(['PUSH', 'EMAIL', 'SMS', 'IN_APP']);
  const [category, setCategory] = useState('TRANSACTIONAL');
  const [priority, setPriority] = useState('NORMAL');
  const [dedupKey, setDedupKey] = useState('');
  const [useIdempotency, setUseIdempotency] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(`idem_${Date.now()}`);

  // Fault simulation toggles
  const [failWith503, setFailWith503] = useState(false);
  const [failWithInvalidToken, setFailWithInvalidToken] = useState(false);

  // Dynamic variables
  const [variables, setVariables] = useState<Record<string, any>>({
    orderId: 'ORD-9921',
    carrier: 'BlueDart Express',
    eta: 'Tomorrow, 3:00 PM',
    trackingUrl: 'https://track.example.com/ORD-9921',
    email: 'user.john@example.com',
    phoneNumber: '+1 (555) 349-2041',
  });

  const [loading, setLoading] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<any>(null);

  const applyPreset = (preset: string) => {
    if (preset === 'order') {
      setTemplateId('order_shipped_v1');
      setCategory('TRANSACTIONAL');
      setPriority('HIGH');
      setChannels(['PUSH', 'EMAIL', 'SMS', 'IN_APP']);
      setDedupKey(`order-${Math.floor(1000 + Math.random() * 9000)}-shipped`);
      setVariables({
        orderId: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        carrier: 'BlueDart Express',
        eta: 'Tomorrow, 2:30 PM',
        trackingUrl: 'https://track.example.com/pkg',
        email: 'john.doe@example.com',
        phoneNumber: '+1 (555) 234-5678',
      });
    } else if (preset === 'otp') {
      setTemplateId('security_otp_v1');
      setCategory('SECURITY');
      setPriority('HIGH');
      setChannels(['SMS', 'IN_APP']);
      setDedupKey('');
      setVariables({
        otp: Math.floor(100000 + Math.random() * 900000).toString(),
        phoneNumber: '+1 (555) 987-6543',
      });
    } else if (preset === 'sale') {
      setTemplateId('flash_sale_v1');
      setCategory('MARKETING');
      setPriority('LOW');
      setChannels(['PUSH', 'EMAIL', 'IN_APP']);
      setDedupKey('');
      setVariables({
        discount: '40',
        category: 'Electronics & Audio',
        promoCode: 'DIWALI40',
        expiresAt: 'Midnight Tonight',
        email: 'deals@example.com',
      });
    } else if (preset === 'welcome') {
      setTemplateId('welcome_user_v1');
      setCategory('TRANSACTIONAL');
      setPriority('NORMAL');
      setChannels(['EMAIL', 'IN_APP']);
      setDedupKey('');
      setVariables({
        name: 'Alex Johnson',
        email: 'alex.j@example.com',
      });
    }
  };

  const handleToggleChannel = (ch: string) => {
    if (channels.includes(ch)) {
      setChannels(channels.filter((c) => c !== ch));
    } else {
      setChannels([...channels, ch]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLastReceipt(null);

    try {
      const payloadVars = {
        ...variables,
        failWith503,
        failWithInvalidToken,
      };

      const receipt = await api.sendNotification(
        {
          userId,
          templateId,
          channels,
          category,
          priority,
          dedupKey: dedupKey.trim() || undefined,
          variables: payloadVars,
        },
        useIdempotency ? idempotencyKey : undefined,
      );

      setLastReceipt(receipt);
      if (onSent) onSent(receipt);
    } catch (err: any) {
      alert(`Error sending notification: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            Notification Dispatch Studio
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Test multi-channel fan-out, preference filtering, quiet-hour deferrals, and fault recovery
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1 font-medium">Quick Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset('order')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-950/60 hover:bg-blue-900/80 text-blue-300 border border-blue-800/60 rounded-lg text-xs font-medium transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Order Shipped
          </button>
          <button
            type="button"
            onClick={() => applyPreset('otp')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 rounded-lg text-xs font-medium transition"
          >
            <Shield className="w-3.5 h-3.5" /> Security OTP
          </button>
          <button
            type="button"
            onClick={() => applyPreset('sale')}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-purple-950/60 hover:bg-purple-900/80 text-purple-300 border border-purple-800/60 rounded-lg text-xs font-medium transition"
          >
            <Gift className="w-3.5 h-3.5" /> Flash Sale
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Recipient User ID */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Recipient User ID
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Template
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="order_shipped_v1">Order Shipped (order_shipped_v1)</option>
              <option value="security_otp_v1">Security Passcode (security_otp_v1)</option>
              <option value="flash_sale_v1">Flash Sale Promo (flash_sale_v1)</option>
              <option value="welcome_user_v1">Welcome User (welcome_user_v1)</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Priority Lane
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="HIGH">HIGH (Transactional Lane)</option>
              <option value="NORMAL">NORMAL (Standard)</option>
              <option value="LOW">LOW (Bulk / Marketing)</option>
            </select>
          </div>
        </div>

        {/* Channels & Category Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Target Channels */}
          <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-xl">
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Dispatch Channels (Fan-out)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'PUSH', label: '📱 Push' },
                { id: 'EMAIL', label: '✉️ Email' },
                { id: 'SMS', label: '💬 SMS' },
                { id: 'IN_APP', label: '🔔 In-App' },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleToggleChannel(ch.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border text-center transition ${
                    channels.includes(ch.id)
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Category */}
          <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-xl">
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Category (governed by ATC policies)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['TRANSACTIONAL', 'MARKETING', 'SECURITY', 'SOCIAL'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-semibold border text-center transition ${
                    category === cat
                      ? 'bg-cyan-600 text-white border-cyan-500'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Deduplication and Idempotency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Deduplication Key (<code className="text-cyan-300">dedupKey</code>)
            </label>
            <input
              type="text"
              placeholder="e.g. order-A88273-shipped (suppresses duplicates within 24h)"
              value={dedupKey}
              onChange={(e) => setDedupKey(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Idempotency Header (<code className="text-cyan-300">Idempotency-Key</code>)
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useIdempotency}
                  onChange={(e) => setUseIdempotency(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600"
                />
                Enable
              </label>
            </div>
            <input
              type="text"
              value={idempotencyKey}
              onChange={(e) => setIdempotencyKey(e.target.value)}
              disabled={!useIdempotency}
              className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none ${
                useIdempotency
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            />
          </div>
        </div>

        {/* Fault Injection Simulation Controls */}
        <div className="bg-slate-950/60 border border-amber-500/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertOctagon className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
              Failure Simulation Controls (Deep Dives 3 & 4)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <label className="flex items-start gap-2 text-slate-300 cursor-pointer bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 hover:border-amber-500/50 transition">
              <input
                type="checkbox"
                checked={failWith503}
                onChange={(e) => setFailWith503(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-amber-500 focus:ring-0"
              />
              <div>
                <span className="font-semibold text-amber-300">Inject 503 Gateway Throttle</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Simulates provider outage. Message enters RabbitMQ exponential backoff retry queue!
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2 text-slate-300 cursor-pointer bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 hover:border-rose-500/50 transition">
              <input
                type="checkbox"
                checked={failWithInvalidToken}
                onChange={(e) => setFailWithInvalidToken(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-rose-500 focus:ring-0"
              />
              <div>
                <span className="font-semibold text-rose-300">Inject 400 Bad Device Token</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Permanent failure: routes immediately to DLQ and revokes invalid device token.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Button & Receipt Box */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={loading || channels.length === 0}
            className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Dispatched to RabbitMQ...' : 'Send Notification (POST /v1/notifications)'}
          </button>

          {lastReceipt && (
            <div
              className={`px-4 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                lastReceipt.state === 'ACCEPTED'
                  ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                <strong>{lastReceipt.state}</strong>: ID <code>{lastReceipt.notificationId}</code>
                {lastReceipt.suppressReason && ` (${lastReceipt.suppressReason})`}
              </span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
