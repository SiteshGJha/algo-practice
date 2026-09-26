'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { RefreshCw, Activity, Layers, Server, ArrowRight, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function PipelineVisualizer() {
  const [status, setStatus] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const [statusRes, analyticsRes] = await Promise.all([
        api.getRabbitMQStatus(),
        api.getAnalytics(),
      ]);
      setStatus(statusRes);
      setAnalytics(analyticsRes);
    } catch (err) {
      console.error('Error fetching pipeline metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const getQueue = (name: string) => {
    return status?.queues?.find((q: any) => q.name === name) || { messageCount: 0, consumerCount: 0 };
  };

  return (
    <div className="space-y-6">
      {/* Top Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Broker Mode</span>
            <span className={`h-2.5 w-2.5 rounded-full ${status?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          </div>
          <div className="mt-2 text-lg font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" />
            {status?.mode || 'Loading...'}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl backdrop-blur">
          <div className="text-xs text-slate-400 font-medium">Total Notifications</div>
          <div className="mt-2 text-2xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400" />
            {analytics?.total || 0}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl backdrop-blur">
          <div className="text-xs text-slate-400 font-medium">Delivered (Success)</div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            {analytics?.delivered || 0}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl backdrop-blur">
          <div className="text-xs text-slate-400 font-medium">Suppressed (ATC / Quiet)</div>
          <div className="mt-2 text-2xl font-bold text-amber-400 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            {analytics?.suppressed || 0}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl backdrop-blur">
          <div className="text-xs text-slate-400 font-medium">Dead Letter Queue</div>
          <div className="mt-2 text-2xl font-bold text-rose-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            {status?.dlqCount || 0}
          </div>
        </div>
      </div>

      {/* Interactive Topology Graph */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              RabbitMQ Architecture & Pipeline Flow
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live AMQP Topic Exchange, priority queue lanes, backoff retries, and dead-letter boundaries
            </p>
          </div>
          <button
            onClick={fetchMetrics}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Pipeline Diagram Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {/* Step 1: Ingestion */}
          <div className="flex flex-col gap-4">
            <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400" /> 1. Intake API
            </div>
            <div className="bg-slate-800/90 border border-blue-500/30 p-4 rounded-xl">
              <div className="text-xs text-blue-400 font-semibold mb-1">POST /v1/notifications</div>
              <div className="text-sm font-bold text-white">Idempotency & Outbox</div>
              <div className="text-xs text-slate-400 mt-2">
                Persists record before publish; deduplicates within 24h window.
              </div>
            </div>

            <div className="flex items-center justify-center text-slate-500 my-1">
              <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
            </div>

            <div className="bg-indigo-950/40 border border-indigo-500/40 p-4 rounded-xl">
              <div className="text-xs text-indigo-400 font-semibold mb-1">Topic Exchange</div>
              <div className="text-sm font-bold text-white">notifications.exchange</div>
              <div className="text-xs text-slate-400 mt-2">
                Broadcasts by routing pattern: <code className="text-indigo-300">notification.requested</code>
              </div>
            </div>
          </div>

          {/* Step 2: Router & ATC */}
          <div className="flex flex-col gap-4">
            <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" /> 2. Router & ATC
            </div>

            <div className="bg-slate-800/90 border border-cyan-500/30 p-4 rounded-xl flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-cyan-400">Queue: notifications.router.queue</span>
                <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 text-xs rounded-full border border-cyan-800 font-mono">
                  {getQueue('notifications.router.queue').messageCount} in queue
                </span>
              </div>
              <div className="text-sm font-bold text-white">Air Traffic Control (ATC)</div>
              <ul className="text-xs text-slate-400 mt-3 space-y-1.5 list-disc list-inside">
                <li>User channel opt-in filter</li>
                <li>Category permission check</li>
                <li>Quiet hours timezone deferral</li>
                <li>Daily frequency cap enforcement</li>
              </ul>
            </div>
          </div>

          {/* Step 3: Priority Channel Lanes */}
          <div className="flex flex-col gap-4">
            <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> 3. RabbitMQ Channel Lanes
            </div>

            <div className="space-y-2.5">
              {/* Push Queues */}
              <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">📱 Push Lanes</div>
                  <div className="text-[10px] text-slate-400">push.transactional & marketing</div>
                </div>
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-xs rounded border border-emerald-800">
                    Txn: {getQueue('push.transactional.queue').messageCount}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-900 text-slate-400 text-xs rounded border border-slate-700">
                    Mkt: {getQueue('push.marketing.queue').messageCount}
                  </span>
                </div>
              </div>

              {/* Email Queues */}
              <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">✉️ Email Lanes</div>
                  <div className="text-[10px] text-slate-400">email.transactional & marketing</div>
                </div>
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-xs rounded border border-emerald-800">
                    Txn: {getQueue('email.transactional.queue').messageCount}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-900 text-slate-400 text-xs rounded border border-slate-700">
                    Mkt: {getQueue('email.marketing.queue').messageCount}
                  </span>
                </div>
              </div>

              {/* SMS Queues */}
              <div className="bg-slate-800/80 border border-slate-700/80 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">💬 SMS Lanes</div>
                  <div className="text-[10px] text-slate-400">sms.transactional & marketing</div>
                </div>
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-xs rounded border border-emerald-800">
                    Txn: {getQueue('sms.transactional.queue').messageCount}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-900 text-slate-400 text-xs rounded border border-slate-700">
                    Mkt: {getQueue('sms.marketing.queue').messageCount}
                  </span>
                </div>
              </div>

              {/* In-App Queue */}
              <div className="bg-slate-800/80 border border-purple-500/30 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-purple-300">🔔 In-App Queue</div>
                  <div className="text-[10px] text-slate-400">inapp.queue (Live WebSocket)</div>
                </div>
                <span className="px-2 py-0.5 bg-purple-950 text-purple-300 text-xs rounded border border-purple-800 font-mono">
                  {getQueue('inapp.queue').messageCount} in queue
                </span>
              </div>
            </div>
          </div>

          {/* Step 4: Resilience & DLQ */}
          <div className="flex flex-col gap-4">
            <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> 4. Resilience & DLQ
            </div>

            {/* Retry Queue */}
            <div className="bg-amber-950/30 border border-amber-500/40 p-3.5 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400">Delayed Retry Queue</span>
                <span className="px-2 py-0.5 bg-amber-900/60 text-amber-200 text-xs rounded font-mono">
                  TTL + Backoff
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1.5">
                Exponential backoff (2s → 4s → 8s). Messages return to exchange on expiry via Dead Letter Exchange.
              </div>
            </div>

            {/* Dead Letter Queue */}
            <div className="bg-rose-950/30 border border-rose-500/40 p-3.5 rounded-xl flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-400">Dead Letter Queue (DLQ)</span>
                <span className="px-2 py-0.5 bg-rose-900/60 text-rose-200 text-xs rounded font-mono">
                  {status?.dlqCount || 0} items
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1.5">
                Unrecoverable errors (400 Bad Token, exhausted 3x retries). Inspectable with one-click replay.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
