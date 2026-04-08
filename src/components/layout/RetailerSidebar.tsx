'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { clsx } from 'clsx';
import { getSession } from '@/lib/auth';
import {
  LayoutDashboard,
  ShoppingCart,
  PlusSquare,
  CreditCard,
  History,
  Package,
  Tag,
  FileText,
  Bell,
  PanelLeftClose,
  PanelLeft,
  Link2,
} from 'lucide-react';
import { useSidebar } from './Sidebar';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  section?: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/retailer/dashboard', icon: <LayoutDashboard size={18} />, section: 'Overview' },
  { label: 'Place Order', href: '/retailer/orders/new', icon: <PlusSquare size={18} />, section: 'Orders' },
  { label: 'My Orders', href: '/retailer/orders', icon: <ShoppingCart size={18} /> },
  { label: 'Payments', href: '/retailer/payments', icon: <CreditCard size={18} />, section: 'Finance' },
  { label: 'My Bills', href: '/retailer/invoices', icon: <FileText size={18} /> },
  { label: 'Item History', href: '/retailer/items', icon: <History size={18} />, section: 'Inventory' },
  { label: 'My Stock', href: '/retailer/stock', icon: <Package size={18} /> },
  { label: 'Offers & Schemes', href: '/retailer/schemes', icon: <Tag size={18} />, section: 'Marketing' },
  { label: 'Notifications', href: '/retailer/notifications', icon: <Bell size={18} />, section: 'Updates' },
];

export default function RetailerSidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useSidebar();
  const [wholesalerName, setWholesalerName] = useState('');

  useEffect(() => {
    const session = getSession();
    if (session?.wholesaler_name) setWholesalerName(session.wholesaler_name);
  }, []);

  return (
    <aside
      className="no-print"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        background: 'var(--bg-sidebar)',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        transition: `width var(--duration-normal) var(--ease-out)`,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        style={{
          height: 'var(--topbar-height)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 var(--space-4)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}
      >
        <Link href="/retailer/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>M</span>
          </div>
          {!collapsed && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9375rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1.2 }}>
                MarketPilot
              </span>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.6875rem', fontWeight: 500, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                RETAILER
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: `var(--space-4) var(--space-3)` }}>
        {navItems.map((item, idx) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          const showSection = item.section && !collapsed;

          return (
            <div key={item.href}>
              {showSection && (
                <div
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'rgba(255,255,255,0.3)',
                    padding: `${idx > 0 ? 'var(--space-5)' : '0'} var(--space-3) var(--space-2)`,
                  }}
                >
                  {item.section}
                </div>
              )}
              <Link
                href={item.href}
                title={collapsed ? item.label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: collapsed ? 'var(--space-2) 0' : 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8125rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                  background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                  textDecoration: 'none',
                  transition: `all var(--duration-fast) var(--ease-out)`,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  marginBottom: 2,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'var(--bg-sidebar-hover)';
                    e.currentTarget.style.color = 'var(--text-sidebar-active)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-sidebar)';
                  }
                }}
              >
                <span style={{ flexShrink: 0, display: 'flex' }}>{item.icon}</span>
                {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Wholesaler link badge */}
      {wholesalerName && !collapsed && (
        <div style={{ padding: '0 var(--space-3) var(--space-2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Link2 size={12} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.5625rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1 }}>Wholesaler</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.4 }}>{wholesalerName}</div>
            </div>
          </div>
        </div>
      )}

      {/* Collapse Button */}
      <div style={{ padding: 'var(--space-3)', borderTop: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8125rem',
            color: 'var(--text-sidebar)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            transition: `all var(--duration-fast)`,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-sidebar-hover)'; e.currentTarget.style.color = 'var(--text-sidebar-active)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-sidebar)'; }}
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
