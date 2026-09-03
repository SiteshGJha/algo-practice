export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  userEmail: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING';
  details: string;
}

// In-memory server-side audit store (in production this writes to DB / SIEM system)
const auditLogs: AuditLog[] = [
  {
    id: 'log-101',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    action: 'USER_LOGIN',
    userEmail: 'trader@fintech.com',
    ipAddress: '192.168.1.45',
    status: 'SUCCESS',
    details: 'User logged in via mobile device',
  },
  {
    id: 'log-102',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    action: 'STOCK_SEARCH',
    userEmail: 'trader@fintech.com',
    ipAddress: '192.168.1.45',
    status: 'SUCCESS',
    details: 'Queried ticker NVDA with filter > $1000',
  },
  {
    id: 'log-103',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    action: 'EMAIL_SENT',
    userEmail: 'system@fintech.com',
    ipAddress: '10.0.0.12',
    status: 'SUCCESS',
    details: 'Stock digest alert email dispatched to trader@fintech.com',
  },
];

export function addAuditLog(entry: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
  const newLog: AuditLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  auditLogs.unshift(newLog);
  return newLog;
}

export function getAuditLogs(): AuditLog[] {
  return auditLogs;
}
