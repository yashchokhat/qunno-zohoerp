'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { Search, FileText, ExternalLink, AlertCircle } from 'lucide-react';

interface Invoice {
  invoice_id: string;
  invoice_number?: string;
  date?: string;
  due_date?: string;
  customer_name?: string;
  total?: number;
  balance?: number;
  status?: string;
  currency_code?: string;
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return <span className="badge badge-neutral">Unknown</span>;
  const s = status.toLowerCase();
  if (s === 'paid') return <span className="badge badge-success">{status}</span>;
  if (s === 'overdue') return <span className="badge badge-error">{status}</span>;
  if (s === 'draft' || s === 'void') return <span className="badge badge-neutral">{status}</span>;
  if (s === 'sent' || s === 'unpaid' || s === 'partially_paid') return <span className="badge badge-warning">{status}</span>;
  return <span className="badge badge-accent">{status}</span>;
}

export default function InvoicesPage() {
  useAuthGuard();
  const { addToast, ToastRenderer } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: '25' });
      if (search) params.set('search_text', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/invoices?${params}`);
      if (res.status === 401) { window.location.href = '/login'; return; }
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch invoices');
      }
      const data = await res.json();
      setInvoices(data.invoices || []);
      setHasMore(data.hasMore || false);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, addToast]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const handleSearch = () => { setSearch(searchInput.trim()); setPage(1); };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Invoices"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Invoices' }]}
          onRefresh={fetchInvoices}
          isRefreshing={isLoading}
        />
        <main className="page-content">
          {/* API limitation notice */}
          <div className="conn-banner warning" style={{ marginBottom: 16, fontSize: 12 }}>
            <AlertCircle size={14} />
            <span>
              Invoice access requires an active Zoho ERP subscription with the invoices module enabled
              and the <code style={{ fontFamily: 'monospace', background: 'rgba(0,0,0,0.06)', padding: '1px 4px', borderRadius: 3 }}>ZohoERP.invoices.READ</code> scope.
              Some plans may not support this endpoint.
            </span>
          </div>

          {/* Filters */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="search-input-wrapper" style={{ flex: '1 1 200px', minWidth: 200 }}>
                <Search size={14} />
                <input
                  className="input"
                  placeholder="Search invoices..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  aria-label="Search invoices"
                />
              </div>
              <select
                className="input"
                style={{ width: 160 }}
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
                <option value="void">Void</option>
                <option value="partially_paid">Partially Paid</option>
              </select>
              <button className="btn btn-primary btn-md" onClick={handleSearch}>Search</button>
            </div>
          </div>

          {/* Error state */}
          {error && !isLoading && (
            <div className="conn-banner disconnected" style={{ marginBottom: 16 }}>
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* Table */}
          {isLoading ? (
            <TableSkeleton rows={8} cols={6} />
          ) : invoices.length === 0 && !error ? (
            <div className="table-container">
              <div className="empty-state">
                <div className="empty-state-icon"><FileText size={24} /></div>
                <p className="font-semibold text-primary">No invoices found</p>
                <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
                  {search ? 'Try a different search term.' : 'Invoices will appear here once available.'}
                </p>
              </div>
            </div>
          ) : invoices.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Date</th>
                    <th>Due Date</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Balance</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.invoice_id}>
                      <td className="font-medium text-accent" style={{ fontSize: 12 }}>
                        {inv.invoice_number || inv.invoice_id.slice(-8)}
                      </td>
                      <td className="text-sm text-secondary">
                        {inv.date ? new Date(inv.date).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="text-sm" style={{
                        color: inv.due_date && new Date(inv.due_date) < new Date() && inv.status !== 'paid'
                          ? 'var(--error)' : 'var(--text-secondary)',
                      }}>
                        {inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="text-sm font-medium">{inv.customer_name || '—'}</td>
                      <td className="text-sm">
                        {inv.total != null ? `${inv.currency_code || '₹'}${inv.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="text-sm" style={{ color: (inv.balance ?? 0) > 0 ? 'var(--error)' : 'var(--success)' }}>
                        {inv.balance != null ? `${inv.currency_code || '₹'}${inv.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td><StatusBadge status={inv.status} /></td>
                      <td><ExternalLink size={13} style={{ color: 'var(--text-tertiary)' }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} hasMore={hasMore} onPageChange={setPage} isLoading={isLoading} />
            </div>
          ) : null}
        </main>
      </div>
      <ToastRenderer />
    </div>
  );
}
