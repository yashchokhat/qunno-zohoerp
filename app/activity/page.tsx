'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { Activity, CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  operation: string;
  endpoint: string;
  status: 'success' | 'error' | 'warning';
  statusCode?: number;
  message?: string;
  duration?: number;
  retryable?: boolean;
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'success') return <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />;
  if (status === 'error') return <XCircle size={14} style={{ color: 'var(--error)' }} />;
  return <AlertTriangle size={14} style={{ color: 'var(--warning)' }} />;
}

export default function ActivityPage() {
  useAuthGuard();
  const { addToast, ToastRenderer } = useToast();
  const [log, setLog] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  const fetchLog = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/activity?limit=100');
      if (res.status === 401) { window.location.href = '/login'; return; }
      if (!res.ok) throw new Error('Failed to fetch activity log');
      const data = await res.json();
      setLog(data.log || []);
      setFetchedAt(data.fetchedAt);
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchLog(); }, [fetchLog]);

  const successCount = log.filter((e) => e.status === 'success').length;
  const errorCount = log.filter((e) => e.status === 'error').length;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Activity Log"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Activity Log' }]}
          onRefresh={fetchLog}
          isRefreshing={isLoading}
          lastFetched={fetchedAt}
        />
        <main className="page-content">
          {/* Summary */}
          <div className="grid-cols-3" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: '#F2F4F7', color: 'var(--text-secondary)' }}>
                <Activity size={20} />
              </div>
              <div className="stat-value">{log.length}</div>
              <div className="stat-label">Total Operations</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
                <CheckCircle2 size={20} />
              </div>
              <div className="stat-value">{successCount}</div>
              <div className="stat-label">Successful</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--error-bg)', color: 'var(--error)' }}>
                <XCircle size={20} />
              </div>
              <div className="stat-value">{errorCount}</div>
              <div className="stat-label">Errors</div>
            </div>
          </div>

          {/* Log */}
          <div className="table-container">
            {isLoading ? (
              <div style={{ padding: 24 }}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 6 }} />
                ))}
              </div>
            ) : log.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Activity size={24} /></div>
                <p className="font-semibold text-primary">No activity recorded yet</p>
                <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
                  API activity will appear here as you use the application.
                </p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Operation</th>
                    <th>Endpoint</th>
                    <th>Duration</th>
                    <th>Message</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((entry) => (
                    <tr key={entry.id} style={{ cursor: 'default' }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <StatusIcon status={entry.status} />
                          <span className={`badge badge-${entry.status === 'success' ? 'success' : entry.status === 'error' ? 'error' : 'warning'}`} style={{ fontSize: 10 }}>
                            {entry.statusCode || entry.status}
                          </span>
                        </div>
                      </td>
                      <td className="text-sm font-medium">{entry.operation}</td>
                      <td>
                        <span className="text-tertiary" style={{ fontSize: 11, fontFamily: 'monospace', wordBreak: 'break-all' }}>
                          {entry.endpoint.replace('https://www.zohoapis.in/erp/v3', '').replace('https://accounts.zoho.in', '[auth]')}
                        </span>
                      </td>
                      <td className="text-secondary text-sm">
                        {entry.duration != null ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} />
                            {entry.duration}ms
                          </span>
                        ) : '—'}
                      </td>
                      <td className="text-secondary" style={{ fontSize: 12, maxWidth: 240 }}>
                        {entry.message || '—'}
                        {entry.retryable && (
                          <span className="badge badge-warning" style={{ marginLeft: 6, fontSize: 9 }}>RETRYABLE</span>
                        )}
                      </td>
                      <td className="text-secondary" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                        {new Date(entry.timestamp).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
      <ToastRenderer />
    </div>
  );
}
