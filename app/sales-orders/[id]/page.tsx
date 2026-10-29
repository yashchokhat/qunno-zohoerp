'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft } from 'lucide-react';

interface SalesOrder {
  salesorder_id: string;
  salesorder_number?: string;
  date?: string;
  shipment_date?: string;
  status?: string;
  customer_name?: string;
  reference_number?: string;
  currency_code?: string;
  total?: number;
  sub_total?: number;
  tax_total?: number;
  discount?: number;
  shipping_charge?: number;
  notes?: string;
  line_items?: Array<{
    line_item_id?: string;
    name?: string;
    description?: string;
    quantity?: number;
    unit?: string;
    rate?: number;
    item_total?: number;
  }>;
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return <span className="badge badge-neutral">Unknown</span>;
  const s = status.toLowerCase();
  if (s === 'invoiced') return <span className="badge badge-success">{status}</span>;
  if (s === 'void') return <span className="badge badge-error">{status}</span>;
  if (s === 'draft') return <span className="badge badge-neutral">{status}</span>;
  if (s === 'open') return <span className="badge badge-accent">{status}</span>;
  return <span className="badge badge-warning">{status}</span>;
}

export default function SalesOrderDetailPage() {
  useAuthGuard();
  const params = useParams();
  const router = useRouter();
  const { addToast, ToastRenderer } = useToast();
  const [order, setOrder] = useState<SalesOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!params.id) return;
    fetch(`/api/sales-orders/${params.id}`)
      .then((r) => {
        if (r.status === 401) { window.location.href = '/login'; return null; }
        return r.json();
      })
      .then((data) => { if (data) setOrder(data.salesOrder); })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setIsLoading(false));
  }, [params.id, addToast]);

  if (isLoading) {
    return (
      <div className="app-shell">
        <Sidebar />
        <div className="main-content">
          <Topbar title="Sales Order" breadcrumbs={[{ label: 'Sales Orders', href: '/sales-orders' }, { label: 'Loading...' }]} />
          <main className="page-content">
            <div className="card" style={{ padding: 32 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 16, marginBottom: 12, width: `${60 + i * 5}%` }} />
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="app-shell">
        <Sidebar />
        <div className="main-content">
          <Topbar title="Order Not Found" />
          <main className="page-content">
            <div className="empty-state">
              <p className="text-secondary">Sales order not found.</p>
              <button className="btn btn-primary btn-md" style={{ marginTop: 16 }} onClick={() => router.push('/sales-orders')}>
                Back to Orders
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const currency = order.currency_code || '₹';

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title={`Order ${order.salesorder_number || order.salesorder_id.slice(-8)}`}
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Sales Orders', href: '/sales-orders' },
            { label: order.salesorder_number || order.salesorder_id },
          ]}
          actions={
            <button className="btn btn-secondary btn-md" onClick={() => router.push('/sales-orders')}>
              <ArrowLeft size={14} /> Back
            </button>
          }
        />
        <main className="page-content">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
            {/* Line items */}
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <div>
                    <h2 className="font-semibold">
                      Sales Order{order.salesorder_number ? ` ${order.salesorder_number}` : ''}
                    </h2>
                    <p className="text-secondary text-sm">Customer: {order.customer_name || 'Unknown'}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="card-body" style={{ padding: 0 }}>
                  {order.line_items && order.line_items.length > 0 ? (
                    <table>
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Qty</th>
                          <th>Unit</th>
                          <th>Rate</th>
                          <th style={{ textAlign: 'right' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.line_items.map((item, i) => (
                          <tr key={item.line_item_id || i} style={{ cursor: 'default' }}>
                            <td>
                              <div className="font-medium text-sm">{item.name || '—'}</div>
                              {item.description && <div className="text-tertiary" style={{ fontSize: 11 }}>{item.description}</div>}
                            </td>
                            <td className="text-sm">{item.quantity ?? '—'}</td>
                            <td className="text-sm text-secondary">{item.unit || '—'}</td>
                            <td className="text-sm">
                              {item.rate != null ? `${currency}${item.rate.toFixed(2)}` : '—'}
                            </td>
                            <td className="text-sm font-medium" style={{ textAlign: 'right' }}>
                              {item.item_total != null ? `${currency}${item.item_total.toFixed(2)}` : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="empty-state" style={{ padding: 32 }}>
                      <p className="text-secondary text-sm">No line items available</p>
                    </div>
                  )}
                </div>
              </div>

              {order.notes && (
                <div className="card">
                  <div className="card-header"><h3 className="font-semibold text-sm">Notes</h3></div>
                  <div className="card-body"><p className="text-secondary text-sm">{order.notes}</p></div>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="card">
              <div className="card-header"><h3 className="font-semibold text-sm">Order Summary</h3></div>
              <div className="card-body" style={{ padding: '12px 16px' }}>
                {order.date && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Order Date</span>
                    <span className="text-sm font-medium">{new Date(order.date).toLocaleDateString('en-IN')}</span>
                  </div>
                )}
                {order.shipment_date && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Shipment Date</span>
                    <span className="text-sm">{new Date(order.shipment_date).toLocaleDateString('en-IN')}</span>
                  </div>
                )}
                {order.reference_number && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Reference</span>
                    <span className="text-sm">{order.reference_number}</span>
                  </div>
                )}
                <div className="divider" style={{ margin: '12px 0' }} />
                {order.sub_total != null && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Subtotal</span>
                    <span className="text-sm">{currency}{order.sub_total.toFixed(2)}</span>
                  </div>
                )}
                {order.tax_total != null && order.tax_total > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Tax</span>
                    <span className="text-sm">{currency}{order.tax_total.toFixed(2)}</span>
                  </div>
                )}
                {order.shipping_charge != null && order.shipping_charge > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="text-secondary text-sm">Shipping</span>
                    <span className="text-sm">{currency}{order.shipping_charge.toFixed(2)}</span>
                  </div>
                )}
                <div className="divider" style={{ margin: '12px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-accent">
                    {currency}{(order.total ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <ToastRenderer />
    </div>
  );
}
