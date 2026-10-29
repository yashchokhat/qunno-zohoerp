'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import { Search, Users, UserCheck, UserX, Plus, ExternalLink } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';

interface Contact {
  contact_id: string;
  contact_name: string;
  company_name?: string;
  contact_type?: string;
  status?: string;
  email?: string;
  phone?: string;
  outstanding_receivable_amount?: number;
}

export default function ContactsPage() {
  useAuthGuard();
  const { addToast, ToastRenderer } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [contactType, setContactType] = useState<string>('');
  const [status, setStatus] = useState<string>('active');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({
    contact_name: '',
    company_name: '',
    contact_type: 'customer',
    email: '',
    phone: '',
  });
  const [createErrors, setCreateErrors] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: '25',
      });
      if (search) params.set('search_text', search);
      if (contactType) params.set('contact_type', contactType);
      if (status) params.set('status', status);

      const res = await fetch(`/api/contacts?${params}`);
      if (res.status === 401) { window.location.href = '/login'; return; }
      if (!res.ok) throw new Error('Failed to fetch contacts');
      const data = await res.json();
      setContacts(data.contacts || []);
      setHasMore(data.hasMore || false);
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, contactType, status, addToast]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleSearch = () => {
    setSearch(searchInput.trim());
    setPage(1);
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErrors([]);

    if (!createForm.contact_name.trim()) {
      setCreateErrors(['Contact name is required']);
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateErrors(data.details || [data.error || 'Failed to create contact']);
        return;
      }
      setShowCreateDialog(false);
      setCreateForm({ contact_name: '', company_name: '', contact_type: 'customer', email: '', phone: '' });
      addToast(`Contact "${data.contact.contact_name}" created successfully`, 'success');
      fetchContacts();
    } catch (err) {
      setCreateErrors([(err as Error).message]);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Contacts"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Contacts' }]}
          actions={
            <button className="btn btn-primary btn-md" onClick={() => setShowCreateDialog(true)}>
              <Plus size={14} /> New Contact
            </button>
          }
          onRefresh={fetchContacts}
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
                  placeholder="Search contacts..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  aria-label="Search contacts"
                />
              </div>
              <select
                className="input"
                style={{ width: 140 }}
                value={contactType}
                onChange={(e) => { setContactType(e.target.value); setPage(1); }}
                aria-label="Filter by type"
              >
                <option value="">All Types</option>
                <option value="customer">Customers</option>
                <option value="vendor">Vendors</option>
              </select>
              <select
                className="input"
                style={{ width: 130 }}
                value={status}
                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <button className="btn btn-primary btn-md" onClick={handleSearch}>
                Search
              </button>
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <TableSkeleton rows={8} cols={5} />
          ) : contacts.length === 0 ? (
            <div className="table-container">
              <div className="empty-state">
                <div className="empty-state-icon"><Users size={24} /></div>
                <p className="font-semibold text-primary">No contacts found</p>
                <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
                  {search ? 'Try a different search term or clear filters.' : 'Create your first contact to get started.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Contact Name</th>
                    <th>Company</th>
                    <th>Type</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr
                      key={contact.contact_id}
                      onClick={() => window.location.href = `/contacts/${contact.contact_id}`}
                    >
                      <td>
                        <div className="font-medium text-sm">{contact.contact_name}</div>
                      </td>
                      <td className="text-sm text-secondary">{contact.company_name || '—'}</td>
                      <td>
                        <span className={`badge ${contact.contact_type === 'vendor' ? 'badge-warning' : 'badge-accent'}`}>
                          {contact.contact_type === 'vendor' ? (
                            <><UserX size={10} style={{ marginRight: 3 }} />Vendor</>
                          ) : (
                            <><UserCheck size={10} style={{ marginRight: 3 }} />Customer</>
                          )}
                        </span>
                      </td>
                      <td className="text-sm text-secondary">{contact.email || '—'}</td>
                      <td className="text-sm text-secondary">{contact.phone || '—'}</td>
                      <td>
                        <span className={`badge ${contact.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>
                          {contact.status || 'unknown'}
                        </span>
                      </td>
                      <td>
                        <ExternalLink size={13} style={{ color: 'var(--text-tertiary)' }} />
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

      {/* Create Contact Dialog */}
      <Dialog
        open={showCreateDialog}
        onClose={() => { setShowCreateDialog(false); setCreateErrors([]); }}
        title="New Contact"
        footer={
          <>
            <button className="btn btn-secondary btn-md" onClick={() => setShowCreateDialog(false)} disabled={isCreating}>
              Cancel
            </button>
            <button className="btn btn-primary btn-md" onClick={handleCreateContact} disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create Contact'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateContact}>
          {createErrors.length > 0 && (
            <div className="conn-banner disconnected" style={{ marginBottom: 16 }}>
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {createErrors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label required">Contact Name</label>
              <input
                className="input"
                value={createForm.contact_name}
                onChange={(e) => setCreateForm({ ...createForm, contact_name: e.target.value })}
                placeholder="Enter contact name"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input
                className="input"
                value={createForm.company_name}
                onChange={(e) => setCreateForm({ ...createForm, company_name: e.target.value })}
                placeholder="Enter company name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Type</label>
              <select
                className="input"
                value={createForm.contact_type}
                onChange={(e) => setCreateForm({ ...createForm, contact_type: e.target.value })}
              >
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
              </select>
            </div>
            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="email@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="input"
                  type="tel"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  placeholder="+91 ..."
                />
              </div>
            </div>
          </div>
        </form>
      </Dialog>

      <ToastRenderer />
    </div>
  );
}
