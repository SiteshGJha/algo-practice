'use client';

import React, { useState } from 'react';
import { AuditLog } from '@/lib/auditLogger';
import { Shield, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

interface AuditLogTableProps {
  logs: AuditLog[];
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ logs }) => {
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs = logs.filter(
    (log) => filterAction === 'ALL' || log.action === filterAction
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-400" />
          <h3 className="font-bold text-white text-base">System Security Audit Log</h3>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400">Filter Action:</span>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-slate-950 text-slate-200 border border-slate-800 rounded-md px-3 py-1.5 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Actions</option>
            <option value="USER_LOGIN">USER_LOGIN</option>
            <option value="STOCK_SEARCH">STOCK_SEARCH</option>
            <option value="EMAIL_SENT">EMAIL_SENT</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto bg-slate-900 rounded-xl border border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">User Email</th>
              <th className="p-4">IP Address</th>
              <th className="p-4">Status</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/40">
                <td className="p-4 text-slate-400 whitespace-nowrap text-xs flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="p-4 font-mono text-xs font-semibold text-blue-400">{log.action}</td>
                <td className="p-4 text-slate-200">{log.userEmail}</td>
                <td className="p-4 font-mono text-xs text-slate-400">{log.ipAddress}</td>
                <td className="p-4">
                  {log.status === 'SUCCESS' ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full text-xs font-medium">
                      <CheckCircle2 className="w-3 h-3" /> SUCCESS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-rose-950 text-rose-400 border border-rose-800 px-2 py-0.5 rounded-full text-xs font-medium">
                      <AlertTriangle className="w-3 h-3" /> FAILURE
                    </span>
                  )}
                </td>
                <td className="p-4 text-slate-300 text-xs max-w-xs truncate">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
