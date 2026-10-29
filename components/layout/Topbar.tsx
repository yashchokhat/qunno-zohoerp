'use client';

import Link from 'next/link';
import { RefreshCw, WifiOff, Sparkles } from 'lucide-react';

interface TopbarProps {
  title: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
  connectionStatus?: { connected: boolean; organizationId: string | null; organizationName?: string };
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastFetched?: string | null;
}

export function Topbar({
  title,
  breadcrumbs,
  actions,
  connectionStatus,
  onRefresh,
  isRefreshing,
  lastFetched,
}: TopbarProps) {
  return (
    <header className="topbar">
      {/* Title & Breadcrumbs */}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: 2 }}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {i > 0 && <span className="breadcrumb-sep">/</span>}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="text-secondary"
                    style={{ textDecoration: 'none', transition: 'color 0.15s ease' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#0F172A')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-tertiary">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1
          className="text-xl font-bold"
          style={{
            margin: 0,
            lineHeight: 1.2,
            letterSpacing: '-0.015em',
            color: '#0F172A',
          }}
        >
          {title}
        </h1>
      </div>

      {/* Status Bar & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        {connectionStatus !== undefined && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 9999,
              background: connectionStatus.connected ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${connectionStatus.connected ? '#A7F3D0' : '#FECACA'}`,
            }}
          >
            {connectionStatus.connected ? (
              <span className="pulse-beacon" style={{ width: 7, height: 7 }}>
                <span className="core" />
                <span className="ring" />
              </span>
            ) : (
              <WifiOff size={13} style={{ color: '#DC2626' }} />
            )}
            <span
              style={{
                fontSize: 12,
                color: connectionStatus.connected ? '#059669' : '#DC2626',
                fontWeight: 600,
                letterSpacing: '0.01em',
              }}
            >
              {connectionStatus.connected ? 'Zoho Live' : 'Disconnected'}
            </span>
          </div>
        )}

        {lastFetched && (
          <span
            style={{
              fontSize: 11,
              color: '#64748B',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Sparkles size={11} style={{ color: '#2563EB' }} />
            Synced {new Date(lastFetched).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        )}

        {onRefresh && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh data"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <RefreshCw
              size={13}
              style={{
                animation: isRefreshing ? 'spin 1s linear infinite' : undefined,
                color: isRefreshing ? '#2563EB' : 'currentColor',
              }}
            />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
          </button>
        )}

        {actions}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </header>
  );
}
