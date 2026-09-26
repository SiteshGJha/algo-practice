'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Search, RefreshCw, Eye, CheckCircle, AlertTriangle, Clock, XCircle, ShieldAlert } from 'lucide-react';

export default function TraceInspector() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedNotif, setSelectedNotif] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [filterUser, setFilterUser] = useState('');

  const fetchList = async () => {
    try {
      setLoading(true);
      const data = await api.listNotifications({
        userId: filterUser.trim() || undefined,
        limit: 30,
      });
      setNotifications(data || []);
    } catch (err) {
      console.error('Error listing notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    const interval = setInterval(fetchList, 4000);
    return () => clearInterval(interval);
  }, [filterUser]);

  const inspectNotification = async (id: string) => {
    try {
      const full = await api.getNotification(id);
      setSelectedNotif(full);
    } catch (err) {
      alert('Error fetching notification trace');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> DELIVERED
          </span>
        );
      case 'SUPPRESSED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> SUPPRESSED
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> FAILED
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-950 text-blue-300 border border-blue-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> ACCEPTED
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-400" />
            Audit Trace & Delivery Proof Inspector
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Per-attempt receipts, provider response codes, and end-to-end latency audit logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Filter by userId..."
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={fetchList}
            disabled={loading}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Template / Category</th>
              <th className="px-4 py-3">Channels</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {notifications.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-500">
                  No notifications recorded yet. Dispatch a notification from the studio!
                </td>
              </tr>
            ) : (
              notifications.map((n) => (
                <tr key={n.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono font-medium text-white">{n.id}</td>
                  <td className="px-4 py-3">{n.userId}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-slate-200">{n.templateId}</span>
                    <span className="ml-1.5 text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                      {n.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {n.channels?.map((ch: string) => (
                        <span
                          key={ch}
                          className="px-1.5 py-0.5 bg-slate-800 text-slate-300 text-[10px] rounded font-medium border border-slate-700"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(n.status)}</td>
                  <td className="px-4 py-3 text-slate-400">
                    {new Date(n.createdAt).toLocaleTimeString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => inspectNotification(n.id)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white rounded-lg text-xs font-semibold border border-slate-700 transition flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" /> Trace
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Trace Inspection Modal / Box */}
      {selectedNotif && (
        <div className="mt-6 bg-slate-950 border border-indigo-500/40 rounded-xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Detailed Attempt Trace:
              </span>
              <span className="ml-2 font-mono text-sm font-bold text-white">
                {selectedNotif.id}
              </span>
            </div>
            <button
              onClick={() => setSelectedNotif(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-900 rounded"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <div>
              <span className="text-slate-400 block text-[10px]">RECIPIENT USER</span>
              <span className="font-semibold text-white">{selectedNotif.userId}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">CATEGORY & PRIORITY</span>
              <span className="font-semibold text-white">
                {selectedNotif.category} ({selectedNotif.priority})
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">DEDUP KEY</span>
              <span className="font-semibold text-white">
                {selectedNotif.dedupKey || 'None'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">FINAL STATUS</span>
              <span className="font-semibold text-white">{selectedNotif.status}</span>
            </div>
          </div>

          {selectedNotif.suppressReason && (
            <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Suppressed by ATC:</strong> {selectedNotif.suppressReason}
              </span>
            </div>
          )}

          {/* Attempts List */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase mb-2">
              Delivery Attempts ({selectedNotif.attempts?.length || 0})
            </h4>
            <div className="space-y-2">
              {(!selectedNotif.attempts || selectedNotif.attempts.length === 0) ? (
                <div className="text-xs text-slate-500 p-3 bg-slate-900 rounded-lg">
                  No provider attempts recorded (message might be suppressed, queued, or in-flight).
                </div>
              ) : (
                selectedNotif.attempts.map((att: any) => (
                  <div
                    key={att.id}
                    className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 text-[10px] font-mono font-bold rounded border border-indigo-800">
                        Attempt #{att.attemptNumber}
                      </span>
                      <span className="font-semibold text-white">{att.channel}</span>
                      <span className="text-slate-400">Provider: {att.provider}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[11px] ${
                          att.status === 'DELIVERED' || att.status === 'SENT'
                            ? 'text-emerald-400'
                            : 'text-rose-400 font-bold'
                        }`}
                      >
                        {att.providerResponse || att.status}
                      </span>
                      <span className="text-slate-500 text-[10px]">
                        {new Date(att.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
