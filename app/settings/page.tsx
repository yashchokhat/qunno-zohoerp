'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useToast } from '@/hooks/useToast';
import {
  Wifi,
  WifiOff,
  Building2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  Unlink,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/Dialog';

interface ConnectionStatus {
  connected: boolean;
  hasRefreshToken: boolean;
  expiresAt: string | null;
  organizationId: string | null;
}

interface Organization {
  organization_id: string;
  name: string;
  email?: string;
  plan_name?: string;
  country?: string;
  currency_code?: string;
}

function SettingsContent() {
  useAuthGuard();
  const searchParams = useSearchParams();
  const { addToast, ToastRenderer } = useToast();
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [isSavingOrg, setIsSavingOrg] = useState(false);
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [scopePreset, setScopePreset] = useState<'erp' | 'books' | 'books_granular'>('erp');

  const getActiveScopeString = () => {
    switch (scopePreset) {
      case 'books':
        return 'ZohoBooks.fullaccess.all';
      case 'books_granular':
        return 'ZohoBooks.settings.READ,ZohoBooks.contacts.READ,ZohoBooks.contacts.CREATE,ZohoBooks.salesorders.READ,ZohoBooks.salesorders.CREATE,ZohoBooks.invoices.READ';
      case 'erp':
      default:
        return 'ERP.settings.READ,ERP.contacts.READ,ERP.contacts.CREATE,ERP.contacts.UPDATE,ERP.items.READ,ERP.items.CREATE,ERP.salesorders.READ,ERP.salesorders.CREATE,ERP.invoices.READ';
    }
  };

  // Handle OAuth callback results
  useEffect(() => {
    const connected = searchParams.get('zoho_connected');
    const error = searchParams.get('zoho_error');
    if (connected) addToast('Successfully connected to Zoho ERP!', 'success');
    if (error) addToast(`Zoho connection error: ${decodeURIComponent(error)}`, 'error');
  }, [searchParams, addToast]);

  const fetchStatus = useCallback(async () => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch('/api/zoho/status');
      if (res.status === 401) { window.location.href = '/login'; return; }
      const data = await res.json();
      setStatus(data);
      if (data.organizationId) setSelectedOrgId(data.organizationId);
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoadingStatus(false);
    }
  }, [addToast]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const fetchOrganizations = async () => {
    setIsLoadingOrgs(true);
    try {
      const res = await fetch('/api/zoho/organizations');
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch organizations');
      }
      const data = await res.json();
      setOrgs(data.organizations || []);
      if (data.organizations?.length === 0) {
        addToast('No organizations found for this account.', 'warning');
      }
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsLoadingOrgs(false);
    }
  };

  const saveOrganization = async () => {
    if (!selectedOrgId) return;
    setIsSavingOrg(true);
    try {
      const res = await fetch('/api/zoho/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organization_id: selectedOrgId }),
      });
      if (!res.ok) throw new Error('Failed to save organization');
      addToast('Organization selected and saved.', 'success');
      fetchStatus();
    } catch (err) {
      addToast((err as Error).message, 'error');
    } finally {
      setIsSavingOrg(false);
    }
  };

  const handleDisconnect = async () => {
    setIsDisconnecting(true);
    try {
      await fetch('/api/zoho/connect', { method: 'DELETE' });
      addToast('Disconnected from Zoho.', 'success');
      setShowDisconnectDialog(false);
      fetchStatus();
    } catch {
      addToast('Failed to disconnect. Tokens will expire naturally.', 'warning');
    } finally {
      setIsDisconnecting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar
          title="Settings"
          breadcrumbs={[{ label: 'Home', href: '/dashboard' }, { label: 'Settings' }]}
          connectionStatus={status ?? { connected: false, organizationId: null }}
          onRefresh={fetchStatus}
          isRefreshing={isLoadingStatus}
        />
        <main className="page-content" style={{ maxWidth: 760 }}>
          {/* Connection Status */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {status?.connected ? (
                  <Wifi size={16} style={{ color: 'var(--success)' }} />
                ) : (
                  <WifiOff size={16} style={{ color: 'var(--error)' }} />
                )}
                <h2 className="font-semibold text-base">Zoho ERP Connection</h2>
              </div>
              <span className={`badge ${status?.connected ? 'badge-success' : 'badge-error'}`}>
                {isLoadingStatus ? 'Checking...' : status?.connected ? 'Connected' : 'Not Connected'}
              </span>
            </div>
            <div className="card-body">
              {isLoadingStatus ? (
                <div className="skeleton" style={{ height: 60, borderRadius: 8 }} />
              ) : (
                <>
                  {status?.connected ? (
                    <div className="conn-banner connected" style={{ marginBottom: 20 }}>
                      <CheckCircle2 size={15} />
                      <span>
                        Connected to Zoho ERP (India DC).
                        {status.expiresAt && (
                          <span style={{ marginLeft: 8, opacity: 0.8 }}>
                            Token expires: {new Date(status.expiresAt).toLocaleString('en-IN')}
                          </span>
                        )}
                      </span>
                    </div>
                  ) : (
                    <div className="conn-banner disconnected" style={{ marginBottom: 20 }}>
                      <AlertCircle size={15} />
                      <span>
                        Not connected to Zoho ERP. Click &ldquo;Connect Zoho&rdquo; to authorize access.
                      </span>
                    </div>
                  )}

                  {!status?.connected && (
                    <div style={{ marginBottom: 16, maxWidth: 440 }}>
                      <label className="form-label" style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                        OAuth Scope Preset
                      </label>
                      <select
                        className="input"
                        value={scopePreset}
                        onChange={(e) => setScopePreset(e.target.value as 'erp' | 'books' | 'books_granular')}
                        style={{ fontSize: 13, marginBottom: 6 }}
                      >
                        <option value="erp">Zoho ERP v3 (ERP.settings, ERP.contacts, ERP.salesorders...)</option>
                        <option value="books">Zoho Books Full Access (ZohoBooks.fullaccess.all)</option>
                        <option value="books_granular">Zoho Books Granular (ZohoBooks.contacts, ZohoBooks.salesorders...)</option>
                      </select>
                      <div className="text-tertiary" style={{ fontSize: 11 }}>
                        If Zoho returns &quot;Scope does not exist&quot;, switch to <strong>Zoho Books Full Access</strong> depending on your Zoho account type.
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <a
                      href={`/api/zoho/connect?scope=${encodeURIComponent(getActiveScopeString())}`}
                      className="btn btn-primary btn-md"
                    >
                      <LinkIcon size={14} />
                      {status?.connected ? 'Re-authorize Zoho' : 'Connect Zoho'}
                    </a>
                    {status?.connected && (
                      <button
                        type="button"
                        className="btn btn-danger btn-md"
                        onClick={() => setShowDisconnectDialog(true)}
                      >
                        <Unlink size={14} />
                        Disconnect
                      </button>
                    )}
                  </div>

                  {/* OAuth Details */}
                  <div style={{ marginTop: 20, padding: 16, background: 'var(--bg)', borderRadius: 8, fontSize: 12 }}>
                    <div className="font-semibold text-secondary" style={{ marginBottom: 8 }}>
                      OAuth Configuration
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ width: 140, color: 'var(--text-tertiary)' }}>Client ID</span>
                        <code style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          {process.env.NEXT_PUBLIC_ZOHO_CLIENT_ID || '1000.F3OTB8MT2Y8D2G5NEZL6MCAQTFK2WX'}
                        </code>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ width: 140, color: 'var(--text-tertiary)' }}>Redirect URI</span>
                        <code style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          http://localhost:3000/api/zoho/callback
                        </code>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ width: 140, color: 'var(--text-tertiary)' }}>Accounts Server</span>
                        <code style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          https://accounts.zoho.in
                        </code>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ width: 140, color: 'var(--text-tertiary)' }}>API Base</span>
                        <code style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          https://www.zohoapis.in/erp/v3
                        </code>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Organization Selector */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={16} style={{ color: 'var(--text-secondary)' }} />
                <h2 className="font-semibold text-base">Organization</h2>
              </div>
              {status?.organizationId && (
                <span className="badge badge-accent">
                  ID: {status.organizationId}
                </span>
              )}
            </div>
            <div className="card-body">
              {!status?.connected ? (
                <div className="conn-banner warning">
                  <AlertCircle size={14} />
                  Connect to Zoho first to select an organization.
                </div>
              ) : (
                <>
                  <p className="text-secondary text-sm" style={{ marginBottom: 16 }}>
                    Select the Zoho organization whose data will be displayed in the dashboard.
                    Never guess or hardcode the organization ID — always fetch it from Zoho.
                  </p>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ flex: 1, minWidth: 200 }}>
                      <label className="form-label">Organization</label>
                      <select
                        className="input"
                        value={selectedOrgId}
                        onChange={(e) => setSelectedOrgId(e.target.value)}
                        aria-label="Select organization"
                        disabled={orgs.length === 0}
                      >
                        {orgs.length === 0 ? (
                          <option value="">— Load organizations first —</option>
                        ) : (
                          <>
                            <option value="">Select an organization...</option>
                            {orgs.map((org) => (
                              <option key={org.organization_id} value={org.organization_id}>
                                {org.name} ({org.organization_id})
                              </option>
                            ))}
                          </>
                        )}
                      </select>
                    </div>
                    <button
                      className="btn btn-secondary btn-md"
                      onClick={fetchOrganizations}
                      disabled={isLoadingOrgs}
                    >
                      <RefreshCw size={13} style={{ animation: isLoadingOrgs ? 'spin 1s linear infinite' : undefined }} />
                      {isLoadingOrgs ? 'Loading...' : 'Fetch Orgs'}
                    </button>
                    <button
                      className="btn btn-primary btn-md"
                      onClick={saveOrganization}
                      disabled={!selectedOrgId || isSavingOrg}
                    >
                      {isSavingOrg ? 'Saving...' : 'Select Organization'}
                    </button>
                  </div>

                  {orgs.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <div className="font-semibold text-secondary" style={{ fontSize: 12, marginBottom: 8 }}>
                        Available Organizations
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {orgs.map((org) => (
                          <div
                            key={org.organization_id}
                            style={{
                              padding: '10px 14px',
                              border: `1px solid ${org.organization_id === selectedOrgId ? 'var(--accent)' : 'var(--border)'}`,
                              borderRadius: 8,
                              background: org.organization_id === selectedOrgId ? 'var(--accent-light)' : 'var(--bg)',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                            onClick={() => setSelectedOrgId(org.organization_id)}
                            role="radio"
                            aria-checked={org.organization_id === selectedOrgId}
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && setSelectedOrgId(org.organization_id)}
                          >
                            <div>
                              <div className="font-semibold text-sm">{org.name}</div>
                              <div className="text-tertiary" style={{ fontSize: 11 }}>
                                ID: {org.organization_id}
                                {org.country && ` · ${org.country}`}
                                {org.currency_code && ` · ${org.currency_code}`}
                              </div>
                            </div>
                            {org.organization_id === selectedOrgId && (
                              <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Required Scopes */}
          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-base">Required OAuth Scopes</h2>
            </div>
            <div className="card-body">
              <p className="text-secondary text-sm" style={{ marginBottom: 16 }}>
                The following scopes must be granted during OAuth authorization:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  { scope: 'ERP.settings.READ', desc: 'Read organization settings' },
                  { scope: 'ERP.contacts.READ', desc: 'Read customers and vendors' },
                  { scope: 'ERP.contacts.CREATE', desc: 'Create new contacts' },
                  { scope: 'ERP.contacts.UPDATE', desc: 'Update existing contacts' },
                  { scope: 'ERP.items.READ', desc: 'Read products and items' },
                  { scope: 'ERP.items.CREATE', desc: 'Create items' },
                  { scope: 'ERP.salesorders.READ', desc: 'Read sales orders' },
                  { scope: 'ERP.salesorders.CREATE', desc: 'Create sales orders' },
                  { scope: 'ERP.invoices.READ', desc: 'Read invoices' },
                ].map(({ scope, desc }) => (
                  <div key={scope} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 10px', background: 'var(--bg)', borderRadius: 6 }}>
                    <code style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)', fontWeight: 500 }}>
                      {scope}
                    </code>
                    <span className="text-tertiary" style={{ fontSize: 11 }}>{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={showDisconnectDialog}
        onClose={() => setShowDisconnectDialog(false)}
        onConfirm={handleDisconnect}
        title="Disconnect Zoho"
        message="This will remove stored tokens and disconnect the Zoho integration. You will need to re-authorize to reconnect. Are you sure?"
        confirmLabel="Disconnect"
        variant="danger"
        isLoading={isDisconnecting}
      />

      <ToastRenderer />

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
