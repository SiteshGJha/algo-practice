'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AlertOctagon, RotateCcw, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function DlqConsole() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchDlq = async () => {
    try {
      setLoading(true);
      const data = await api.getDlq();
      setMessages(data || []);
    } catch (err) {
      console.error('Error loading DLQ', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDlq();
    const interval = setInterval(fetchDlq, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleReplay = async (id: string) => {
    try {
      const res = await api.replayDlq(id);
      if (res.success) {
        setActionSuccess(`Replayed message ${id} back to RabbitMQ lane: ${res.destinationQueue}`);
        fetchDlq();
        setTimeout(() => setActionSuccess(null), 3000);
      }
    } catch (err: any) {
      alert(`Failed to replay: ${err.message}`);
    }
  };

  const handlePurge = async (id: string) => {
    try {
      await api.purgeDlq(id);
      fetchDlq();
    } catch (err: any) {
      alert(`Failed to purge: ${err.message}`);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            Dead Letter Queue (DLQ) Reconciler Console
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            RabbitMQ DLX boundary for permanently failed deliveries and exhausted retries
          </p>
        </div>

        <button
          onClick={fetchDlq}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh DLQ
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* DLQ Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Message ID</th>
              <th className="px-4 py-3">Origin Routing Key</th>
              <th className="px-4 py-3">Failure Reason</th>
              <th className="px-4 py-3">Attempts</th>
              <th className="px-4 py-3">Failed At</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {messages.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-500">
                  Dead letter queue is currently empty. No dropped messages!
                </td>
              </tr>
            ) : (
              messages.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono font-medium text-white">{m.id}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[11px] font-mono border border-slate-700">
                      {m.routingKey}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-rose-400 font-semibold">{m.errorReason}</span>
                  </td>
                  <td className="px-4 py-3 font-mono">{m.attempts || 1}</td>
                  <td className="px-4 py-3 text-slate-400">
                    {new Date(m.failedAt || m.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleReplay(m.id)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-sm"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Replay
                      </button>
                      <button
                        onClick={() => handlePurge(m.id)}
                        className="p-1 text-slate-400 hover:text-rose-400 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
