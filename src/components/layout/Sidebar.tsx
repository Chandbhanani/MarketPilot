'use client';

import { useState, createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  FileText,
  CreditCard,
  Tag,
  Truck,
  ScanLine,
  BarChart3,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';

// Sidebar context for collapse state
export const SidebarContext = createContext<{
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}>({ collapsed: false, setCollapsed: () => {} });

export function useSidebar() {
  return useContext(SidebarContext);
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  section?: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={18} />, section: 'Overview' },
  { label: 'Inventory', href: '/inventory', icon: <Package size={18} />, section: 'Operations' },
  { label: 'Retailers', href: '/retailers', icon: <Users size={18} /> },
  { label: 'Orders', href: '/orders', icon: <ShoppingCart size={18} /> },
  { label: 'Invoices', href: '/invoices', icon: <FileText size={18} />, section: 'Finance' },
  { label: 'Payments', href: '/payments', icon: <CreditCard size={18} /> },
  { label: 'Schemes', href: '/schemes', icon: <Tag size={18} />, section: 'Marketing' },
  { label: 'Purchasing', href: '/purchasing', icon: <Truck size={18} />, section: 'Supply' },
  { label: 'OCR Upload', href: '/ocr', icon: <ScanLine size={18} /> },
  { label: 'Reports', href: '/reports', icon: <BarChart3 size={18} />, section: 'Analytics' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useSidebar();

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
      {/* ── Logo ── */}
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
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', textDecoration: 'none' }}>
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
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              MarketPilot
            </span>
          )}
        </Link>
      </div>

      {/* ── Navigation ── */}
      <nav
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: `var(--space-4) var(--space-3)`,
        }}
      >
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

      {/* ── Collapse Button ── */}
      <div
        style={{
          padding: 'var(--space-3)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}
      >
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
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--bg-sidebar-hover)';
            e.currentTarget.style.color = 'var(--text-sidebar-active)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--text-sidebar)';
          }}
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
