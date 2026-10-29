'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  FileText,
  Settings,
  Activity,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

const navItems = [
  {
    group: 'Commerce Operations',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/sales-orders', icon: ShoppingCart, label: 'Sales Orders' },
      { href: '/items', icon: Package, label: 'Products & Items' },
      { href: '/contacts', icon: Users, label: 'Contacts & CRM' },
      { href: '/invoices', icon: FileText, label: 'Invoices & Billing' },
    ],
  },
  {
    group: 'System & Controls',
    items: [
      { href: '/activity', icon: Activity, label: 'Activity Log' },
      { href: '/settings', icon: Settings, label: 'Settings & OAuth' },
    ],
  },
];

interface SidebarProps {
  orgName?: string;
  onSignOut?: () => void;
}

export function Sidebar({ orgName, onSignOut }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/session', { method: 'POST' });
      router.push('/login');
    } catch {
      router.push('/login');
    }
    onSignOut?.();
  };

  return (
    <aside className="sidebar">
      {/* Brand Logo Header */}
      <div className="sidebar-logo">
        <Link href="/dashboard" style={{ textDecoration: 'none' }}>
          <Logo size="md" showSubtitle={true} />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map((group) => (
          <div key={group.group} style={{ marginBottom: 16 }}>
            <div className="sidebar-section-label">{group.group}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                    {isActive && (
                      <ChevronRight
                        size={13}
                        style={{ marginLeft: 'auto', opacity: 0.8, color: '#2563EB' }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Connected Org & User Profile Footer */}
      <div className="sidebar-footer">
        {/* Connected Org Badge */}
        <div
          style={{
            padding: '10px 12px',
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 6,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              flexShrink: 0,
            }}
          >
            <Building2 size={15} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <span className="pulse-beacon" style={{ width: 6, height: 6 }}>
                <span className="core" />
                <span className="ring" />
              </span>
              <span>LIVE ZOHO ERP</span>
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#0F172A',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginTop: 1,
              }}
            >
              {orgName || 'Zoho Active Org'}
            </div>
          </div>
        </div>

        {/* User profile & Sign Out */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px 4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(37, 99, 235, 0.3)',
                flexShrink: 0,
              }}
            >
              A
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#0F172A',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                Administrator
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: '#64748B',
                  lineHeight: 1.2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <ShieldCheck size={10} style={{ color: '#059669' }} />
                <span>Super Admin</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            style={{
              background: 'none',
              border: 'none',
              color: '#64748B',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#DC2626';
              e.currentTarget.style.background = '#FEF2F2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#64748B';
              e.currentTarget.style.background = 'none';
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
