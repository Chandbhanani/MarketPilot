'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar, { SidebarContext } from './Sidebar';
import TopBar from './TopBar';
import RetailerSidebar from './RetailerSidebar';
import RetailerTopBar from './RetailerTopBar';

interface MainLayoutProps {
  children: React.ReactNode;
}

const NO_LAYOUT_PATHS = ['/login', '/signup'];

export default function MainLayout({ children }: MainLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // No sidebar/topbar on auth pages
  if (NO_LAYOUT_PATHS.includes(pathname)) {
    return <>{children}</>;
  }

  // Retailer portal layout — must be exactly '/retailer' or start with '/retailer/'
  // Note: '/retailers' is the wholesaler's retailer management page — must NOT match here
  if (pathname === '/retailer' || pathname?.startsWith('/retailer/')) {
    return (
      <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
          <RetailerSidebar />
          <div
            style={{
              marginLeft: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
              transition: `margin-left var(--duration-normal) var(--ease-out)`,
              minHeight: '100vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <RetailerTopBar />
            <main style={{ flex: 1, padding: 'var(--space-8)', width: '100%', background: 'var(--bg-primary)' }}>
              {children}
            </main>
          </div>
        </div>
      </SidebarContext.Provider>
    );
  }

  // Wholesaler portal layout (default)
  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <Sidebar />
        <div
          style={{
            marginLeft: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
            transition: `margin-left var(--duration-normal) var(--ease-out)`,
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <TopBar />
          <main style={{ flex: 1, padding: 'var(--space-8)', width: '100%', background: 'var(--bg-primary)' }}>
            {children}
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
