import React from 'react';
import { AuditLogTable } from '@/components/AuditLogTable';
import { getAuditLogs } from '@/lib/auditLogger';

export const metadata = {
  title: 'System Audit Logs — FinPortal SSR',
};

export default function AuditLogsPage() {
  const logs = getAuditLogs();

  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">System Security Audit Logs</h1>
        <p className="text-sm text-slate-400 mt-1">
          Complete event audit trails recording user logins, search events, and automated email dispatches.
        </p>
      </div>

      <AuditLogTable logs={logs} />
    </div>
  );
}
