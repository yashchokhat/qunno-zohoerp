'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { ArrowLeft, User, MapPin, CreditCard } from 'lucide-react';

interface Contact {
  contact_id: string;
  contact_name: string;
  company_name?: string;
  contact_type?: string;
  status?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  currency_code?: string;
  outstanding_receivable_amount?: number;
  outstanding_payable_amount?: number;
  billing_address?: {
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  created_time?: string;
  last_modified_time?: string;
  gst_no?: string;
  pan_no?: string;
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: 16, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ width: 160, fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

export default function ContactDetailPage() {
  useAuthGuard();
  const params = useParams();
  const router = useRouter();
  const { addToast, ToastRenderer } = useToast();
  const [contact, setContact] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!params.id) return;
    fetch(`/api/contacts/${params.id}`)
      .then((r) => {
        if (r.status === 401) { window.location.href = '/login'; return null; }
        return r.json();
      })
      .then((data) => {
        if (data) setContact(data.contact);
      })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setIsLoading(false));
  }, [params.id, addToast]);

  if (isLoading) {
    return (
      <div className="app-shell">
        <Sidebar />
        <div className="main-content">
          <Topbar title="Contact Details" breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Contacts', href: '/contacts' }, { label: 'Loading...' }]} />
          <main className="page-content">
            <div className="card" style={{ padding: 32 }}>
              <div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 24 }} />
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div className="skeleton" style={{ height: 16, width: 140 }} />
                  <div className="skeleton" style={{ height: 16, flex: 1 }} />
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="app-shell">
        <Sidebar />
        <div className="main-content">
          <Topbar title="Contact Not Found" />
          <main className="page-content">
            <div className="empty-state">
              <p className="text-secondary">Contact not found or you do not have access.</p>
              <button className="btn btn-primary btn-md" style={{ marginTop: 16 }} onClick={() => router.push('/contacts')}>
                Back to Contacts
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title={contact.contact_name}
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Contacts', href: '/contacts' },
            { label: contact.contact_name },
          ]}
          actions={
            <button className="btn btn-secondary btn-md" onClick={() => router.push('/contacts')}>
              <ArrowLeft size={14} /> Back
            </button>
          }
        />
        <main className="page-content">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
            {/* Main info */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, background: 'var(--accent-light)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                    <User size={20} />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">{contact.contact_name}</h2>
                    {contact.company_name && <p className="text-secondary text-sm">{contact.company_name}</p>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className={`badge ${contact.contact_type === 'vendor' ? 'badge-warning' : 'badge-accent'}`}>
                    {contact.contact_type || 'Contact'}
                  </span>
                  <span className={`badge ${contact.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                    {contact.status || 'Unknown'}
                  </span>
                </div>
              </div>
              <div className="card-body">
                <InfoRow label="Contact ID" value={contact.contact_id} />
                <InfoRow label="Email" value={contact.email} />
                <InfoRow label="Phone" value={contact.phone} />
                <InfoRow label="Mobile" value={contact.mobile} />
                <InfoRow label="Currency" value={contact.currency_code} />
                <InfoRow label="GST Number" value={contact.gst_no} />
                <InfoRow label="PAN Number" value={contact.pan_no} />
                {contact.created_time && (
                  <InfoRow label="Created" value={new Date(contact.created_time).toLocaleString()} />
                )}
                {contact.last_modified_time && (
                  <InfoRow label="Last Modified" value={new Date(contact.last_modified_time).toLocaleString()} />
                )}
              </div>
            </div>

            {/* Side panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Financial summary */}
              <div className="card">
                <div className="card-header">
                  <h3 className="font-semibold text-sm">Financial Summary</h3>
                  <CreditCard size={16} style={{ color: 'var(--text-secondary)' }} />
                </div>
                <div className="card-body" style={{ padding: '12px 16px' }}>
                  {contact.outstanding_receivable_amount != null && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span className="text-secondary text-sm">Receivable</span>
                      <span className="font-semibold text-success" style={{ fontSize: 13 }}>
                        ₹{contact.outstanding_receivable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  {contact.outstanding_payable_amount != null && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="text-secondary text-sm">Payable</span>
                      <span className="font-semibold text-error" style={{ fontSize: 13 }}>
                        ₹{contact.outstanding_payable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  {contact.outstanding_receivable_amount == null && contact.outstanding_payable_amount == null && (
                    <p className="text-tertiary text-sm">No financial data available</p>
                  )}
                </div>
              </div>

              {/* Billing Address */}
              {contact.billing_address && Object.values(contact.billing_address).some(Boolean) && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-sm">Billing Address</h3>
                    <MapPin size={16} style={{ color: 'var(--text-secondary)' }} />
                  </div>
                  <div className="card-body" style={{ padding: '12px 16px', fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                    {contact.billing_address.address && <div>{contact.billing_address.address}</div>}
                    {(contact.billing_address.city || contact.billing_address.state) && (
                      <div>{[contact.billing_address.city, contact.billing_address.state].filter(Boolean).join(', ')}</div>
                    )}
                    {contact.billing_address.zip && <div>{contact.billing_address.zip}</div>}
                    {contact.billing_address.country && <div>{contact.billing_address.country}</div>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <ToastRenderer />
    </div>
  );
}
