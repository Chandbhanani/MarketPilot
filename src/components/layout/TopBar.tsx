'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react';
import { getSession, clearSession, type User as AuthUser } from '@/lib/auth';

export default function TopBar() {
  const router = useRouter();
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session) { router.replace('/login'); return; }
    setUser(session);
  }, [router]);

  const handleLogout = () => { clearSession(); router.push('/login'); };
  const initials = user?.company_name ? user.company_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'WS';

  return (
    <header
      className="no-print"
      style={{
        height: 'var(--topbar-height)',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-default)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-6)',
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', width: 320 }}>
        <Search
          size={15}
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-tertiary)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="Search products, retailers, orders..."
          style={{
            width: '100%',
            paddingLeft: 36,
            paddingRight: 12,
            paddingTop: 8,
            paddingBottom: 8,
            fontSize: '0.8125rem',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            outline: 'none',
            transition: `border-color var(--duration-fast)`,
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
        />
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        {/* Notification */}
        <button
          style={{
            position: 'relative',
            padding: 8,
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            transition: `background var(--duration-fast)`,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Bell size={18} />
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--color-error)',
              border: '2px solid var(--bg-surface)',
            }}
          />
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 28, background: 'var(--border-default)', margin: '0 var(--space-2)' }} />

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              padding: '6px 12px 6px 6px',
              borderRadius: 'var(--radius-md)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: `background var(--duration-fast)`,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span style={{ color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>{initials}</span>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                {user?.company_name || 'Wholesaler'}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', lineHeight: 1.2 }}>
                Wholesaler
              </div>
            </div>
            <ChevronDown
              size={14}
              style={{
                color: 'var(--text-tertiary)',
                transition: `transform var(--duration-fast)`,
                transform: showProfile ? 'rotate(180deg)' : 'none',
              }}
            />
          </button>

          {/* Dropdown */}
          {showProfile && (
            <>
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 40 }}
                onClick={() => setShowProfile(false)}
              />
              <div
                className="animate-slide-down"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: 6,
                  width: 220,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 50,
                  overflow: 'hidden',
                }}
              >
                <div style={{ padding: 'var(--space-3) var(--space-4)', borderBottom: '1px solid var(--border-default)' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{user?.company_name || 'Wholesaler'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{user?.email}</div>
                </div>
                <div style={{ padding: 'var(--space-1) 0' }}>
                  {[
                    { icon: <User size={15} />, label: 'Profile' },
                    { icon: <Settings size={15} />, label: 'Settings' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        padding: 'var(--space-2) var(--space-4)',
                        fontSize: '0.8125rem',
                        color: 'var(--text-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        transition: `all var(--duration-fast)`,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-surface-hover)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                      }}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid var(--border-default)', padding: 'var(--space-1) 0' }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-2) var(--space-4)',
                      fontSize: '0.8125rem',
                      color: 'var(--color-error)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      transition: `background var(--duration-fast)`,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-error-bg)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
