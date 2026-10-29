'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { Search, ShoppingCart, ExternalLink } from 'lucide-react';

interface SalesOrder {
  salesorder_id: string;
  salesorder_number?: string;
  date?: string;
  customer_name?: string;
  total?: number;
  status?: string;
  reference_number?: string;
  currency_code?: string;
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return <span className="badge badge-neutral">Unknown</span>;
  const s = status.toLowerCase();
  if (s === 'invoiced' || s === 'confirmed') return <span className="badge badge-success">{status}</span>;
  if (s === 'void' || s === 'cancelled') return <span className="badge badge-error">{status}</span>;
  if (s === 'draft') return <span className="badge badge-neutral">{status}</span>;
  if (s === 'open' || s === 'partially_invoiced') return <span className="badge badge-accent">{status}</span>;
  return <span className="badge badge-warning">{status}</span>;
}

export default function SalesOrdersPage() {
  useAuthGuard();
  const { addToast, ToastRenderer } = useToast();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: '25' });
      if (search) params.set('search_text', search);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/sales-orders?${params}`);
      if (res.status === 401) { window.location.href = '/login'; return; }
      if (!res.ok) throw new Error('Failed to fetch sales orders');
      const data = await res.json();
      setOrders(data.salesOrders || []);
      setHasMore(data.hasMore || false);
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, addToast]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleSearch = () => { setSearch(searchInput.trim()); setPage(1); };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Sales Orders"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Sales Orders' }]}
          onRefresh={fetchOrders}
          isRefreshing={isLoading}
        />
        <main className="page-content">
          {/* Filters */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="search-input-wrapper" style={{ flex: '1 1 200px', minWidth: 200 }}>
                <Search size={14} />
                <input
                  className="input"
                  placeholder="Search orders..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  aria-label="Search sales orders"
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
                <option value="open">Open</option>
                <option value="invoiced">Invoiced</option>
                <option value="partially_invoiced">Partially Invoiced</option>
                <option value="void">Void</option>
              </select>
              <button className="btn btn-primary btn-md" onClick={handleSearch}>Search</button>
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <TableSkeleton rows={8} cols={6} />
          ) : orders.length === 0 ? (
            <div className="table-container">
              <div className="empty-state">
                <div className="empty-state-icon"><ShoppingCart size={24} /></div>
                <p className="font-semibold text-primary">No sales orders found</p>
                <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
                  {search ? 'Try a different search term.' : 'Sales orders will appear here once created in Zoho.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Reference</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.salesorder_id} onClick={() => window.location.href = `/sales-orders/${order.salesorder_id}`}>
                      <td className="font-medium text-accent" style={{ fontSize: 12 }}>
                        {order.salesorder_number || order.salesorder_id.slice(-8)}
                      </td>
                      <td className="text-sm text-secondary">
                        {order.date ? new Date(order.date).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="text-sm font-medium">{order.customer_name || '—'}</td>
                      <td className="text-sm text-secondary">{order.reference_number || '—'}</td>
                      <td className="text-sm font-medium">
                        {order.total != null
                          ? `${order.currency_code || '₹'}${order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                          : '—'}
                      </td>
                      <td><StatusBadge status={order.status} /></td>
                      <td><ExternalLink size={13} style={{ color: 'var(--text-tertiary)' }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} hasMore={hasMore} onPageChange={setPage} isLoading={isLoading} />
            </div>
          )}
        </main>
      </div>
      <ToastRenderer />
    </div>
  );
}
