'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { Search, Package } from 'lucide-react';

interface Item {
  item_id: string;
  name: string;
  description?: string;
  sku?: string;
  rate?: number;
  unit?: string;
  status?: string;
  stock_on_hand?: number;
  product_type?: string;
  item_type?: string;
}

export default function ItemsPage() {
  useAuthGuard();
  const { addToast, ToastRenderer } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filterBy, setFilterBy] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: '25' });
      if (search) params.set('search_text', search);
      if (filterBy) params.set('filter_by', filterBy);

      const res = await fetch(`/api/items?${params}`);
      if (res.status === 401) { window.location.href = '/login'; return; }
      if (!res.ok) throw new Error('Failed to fetch items');
      const data = await res.json();
      setItems(data.items || []);
      setHasMore(data.hasMore || false);
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, filterBy, addToast]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSearch = () => { setSearch(searchInput.trim()); setPage(1); };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Products & Items"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Products & Items' }]}
          onRefresh={fetchItems}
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
                  placeholder="Search by name or SKU..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  aria-label="Search items"
                />
              </div>
              <select
                className="input"
                style={{ width: 160 }}
                value={filterBy}
                onChange={(e) => { setFilterBy(e.target.value); setPage(1); }}
                aria-label="Filter items"
              >
                <option value="">All Items</option>
                <option value="Status.Active">Active Only</option>
                <option value="Status.Inactive">Inactive Only</option>
              </select>
              <button className="btn btn-primary btn-md" onClick={handleSearch}>Search</button>
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <TableSkeleton rows={8} cols={6} />
          ) : items.length === 0 ? (
            <div className="table-container">
              <div className="empty-state">
                <div className="empty-state-icon"><Package size={24} /></div>
                <p className="font-semibold text-primary">No items found</p>
                <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
                  {search ? 'Try a different search term.' : 'Items will appear here after Zoho sync.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>SKU</th>
                    <th>Rate</th>
                    <th>Unit</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.item_id}>
                      <td>
                        <div className="font-medium text-sm">{item.name}</div>
                        {item.description && (
                          <div className="text-tertiary" style={{ fontSize: 11, marginTop: 2, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.description}
                          </div>
                        )}
                      </td>
                      <td className="text-sm text-secondary">
                        {item.sku || '—'}
                      </td>
                      <td className="text-sm font-semibold">
                        {item.rate != null ? (
                          <span>
                            ₹{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="text-sm text-secondary">{item.unit || '—'}</td>
                      <td className="text-sm">
                        {item.stock_on_hand != null ? (
                          <span style={{ color: item.stock_on_hand === 0 ? 'var(--error)' : item.stock_on_hand < 5 ? 'var(--warning)' : 'var(--text-primary)' }}>
                            {item.stock_on_hand}
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <span className={`badge ${item.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                          {item.status || 'unknown'}
                        </span>
                      </td>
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
