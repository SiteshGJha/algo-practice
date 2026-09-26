import React, { useState, useEffect } from 'react';
import { telemetry } from '../telemetry';
import { getGlobalState, subscribeToGlobalState } from '../state';
import { TelemetryLog, GlobalStoreState } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const TelemetryDrawer: React.FC<Props> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<TelemetryLog[]>([]);
  const [activeTab, setActiveTab] = useState<'logs' | 'state' | 'metrics'>('logs');
  const [globalState, setGlobalState] = useState<GlobalStoreState>(getGlobalState());
  const [filterDomain, setFilterDomain] = useState<string>('all');

  useEffect(() => {
    const unsubTelemetry = telemetry.subscribe(setLogs);
    const unsubState = subscribeToGlobalState(setGlobalState);
    return () => {
      unsubTelemetry();
      unsubState();
    };
  }, []);

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => filterDomain === 'all' || log.mfeDomain === filterDomain);
  const errorCount = logs.filter((l) => l.type === 'error').length;
  const lifecycleCount = logs.filter((l) => l.type === 'lifecycle').length;
  const actionCount = logs.filter((l) => l.type === 'action').length;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '520px',
        maxWidth: '90vw',
        background: '#ffffff',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid #e2e8f0',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          background: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.25rem' }}>📊</span>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>MFE Observability & State Hub</h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            fontSize: '1.25rem',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          ✕
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
        <button
          onClick={() => setActiveTab('logs')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontWeight: activeTab === 'logs' ? 'bold' : 'normal',
            borderBottom: activeTab === 'logs' ? '2px solid #2563eb' : 'none',
            color: activeTab === 'logs' ? '#2563eb' : '#64748b',
            cursor: 'pointer',
          }}
        >
          Live Logs ({filteredLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('state')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontWeight: activeTab === 'state' ? 'bold' : 'normal',
            borderBottom: activeTab === 'state' ? '2px solid #2563eb' : 'none',
            color: activeTab === 'state' ? '#2563eb' : '#64748b',
            cursor: 'pointer',
          }}
        >
          Global Store
        </button>
        <button
          onClick={() => setActiveTab('metrics')}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontWeight: activeTab === 'metrics' ? 'bold' : 'normal',
            borderBottom: activeTab === 'metrics' ? '2px solid #2563eb' : 'none',
            color: activeTab === 'metrics' ? '#2563eb' : '#64748b',
            cursor: 'pointer',
          }}
        >
          Health & Metrics
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {activeTab === 'logs' && (
          <div>
            {/* Filter toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <select
                value={filterDomain}
                onChange={(e) => setFilterDomain(e.target.value)}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              >
                <option value="all">All Domains</option>
                <option value="main-shell">main-shell</option>
                <option value="subapp-products">subapp-products</option>
                <option value="subapp-cart">subapp-cart</option>
                <option value="subapp-auth">subapp-auth</option>
              </select>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => telemetry.captureError(new Error('Simulated network timeout from subapp-products:4001'))}
                  style={{
                    padding: '6px 10px',
                    background: '#fef2f2',
                    color: '#dc2626',
                    border: '1px solid #fecaca',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  Simulate Error
                </button>
                <button
                  onClick={() => telemetry.clear()}
                  style={{
                    padding: '6px 10px',
                    background: '#f1f5f9',
                    color: '#475569',
                    border: '1px solid #cbd5e1',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  Clear Logs
                </button>
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#94a3b8', margin: '40px 0' }}>No telemetry logs recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredLogs.map((log) => {
                  let badgeBg = '#e2e8f0';
                  let badgeColor = '#475569';
                  if (log.type === 'error') {
                    badgeBg = '#fee2e2';
                    badgeColor = '#dc2626';
                  } else if (log.type === 'action') {
                    badgeBg = '#dcfce7';
                    badgeColor = '#15803d';
                  } else if (log.type === 'lifecycle') {
                    badgeBg = '#dbeafe';
                    badgeColor = '#1d4ed8';
                  }

                  return (
                    <div
                      key={log.id}
                      style={{
                        padding: '12px',
                        borderRadius: '6px',
                        border: '1px solid #f1f5f9',
                        background: log.type === 'error' ? '#fff5f5' : '#f8fafc',
                        fontSize: '0.85rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span style={{ background: badgeBg, color: badgeColor, padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600 }}>
                            {log.type.toUpperCase()}
                          </span>
                          <span style={{ fontWeight: 600, color: '#334155' }}>{log.mfeDomain}</span>
                        </div>
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{log.timestamp}</span>
                      </div>
                      <div style={{ color: '#1e293b' }}>{log.message}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'state' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ margin: '0 0 6px 0', color: '#1e293b' }}>Qiankun Global State (Real-time)</h4>
              <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>
                Synchronized across <code>main-shell</code>, <code>subapp-products</code>, <code>subapp-cart</code>, and <code>subapp-auth</code>.
              </p>
            </div>

            <pre
              style={{
                background: '#0f172a',
                color: '#38bdf8',
                padding: '16px',
                borderRadius: '8px',
                overflowX: 'auto',
                fontSize: '0.85rem',
                lineHeight: 1.4,
              }}
            >
              {JSON.stringify(globalState, null, 2)}
            </pre>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div>
            <h4 style={{ margin: '0 0 16px 0', color: '#1e293b' }}>Micro-Frontend Health Status</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Lifecycle Events</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>{lifecycleCount}</div>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Cross-MFE Actions</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{actionCount}</div>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Captured Errors</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: errorCount > 0 ? '#dc2626' : '#059669' }}>
                  {errorCount}
                </div>
              </div>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Sandbox Isolation</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#16a34a' }}>Proxy Window</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
              <h5 style={{ margin: '0 0 12px 0', color: '#334155' }}>Subapp Registry</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                  <span>subapp-products</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Active (Port 4001)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                  <span>subapp-cart</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Active (Port 4002)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px' }}>
                  <span>subapp-auth</span>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Active (Port 4003)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TelemetryDrawer;
