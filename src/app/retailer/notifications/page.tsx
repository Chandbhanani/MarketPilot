'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, Info, AlertTriangle, ShoppingCart, CreditCard } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

const typeIcon: Record<string, React.ReactNode> = {
  info: <Info size={16} />,
  warning: <AlertTriangle size={16} />,
  success: <CheckCheck size={16} />,
  order: <ShoppingCart size={16} />,
  payment: <CreditCard size={16} />,
};

const typeColor: Record<string, string> = {
  info: 'var(--color-info)', warning: 'var(--color-warning)',
  success: 'var(--color-success)', order: '#7c3aed', payment: 'var(--color-primary)',
};

const typeBg: Record<string, string> = {
  info: 'var(--color-info-bg)', warning: 'var(--color-warning-bg)',
  success: 'var(--color-success-bg)', order: '#f5f3ff', payment: 'var(--color-error-bg)',
};

export default function RetailerNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUserId(session.id);
    loadNotifications(session.id);
  }, [router]);

  const loadNotifications = async (rid: string) => {
    const { data } = await supabase
      .from('retailer_notifications')
      .select('*')
      .eq('retailer_id', rid)
      .order('created_at', { ascending: false });
    setNotifications(data || []);
    setLoading(false);
  };

  const markAllRead = async () => {
    await supabase.from('retailer_notifications').update({ read: true }).eq('retailer_id', userId).eq('read', false);
    loadNotifications(userId);
  };

  const markRead = async (id: string) => {
    await supabase.from('retailer_notifications').update({ read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            Notifications
            {unread > 0 && <span style={{ padding: '2px 10px', borderRadius: 'var(--radius-full)', background: 'var(--gradient-primary)', color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>{unread}</span>}
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>Updates and alerts from your wholesaler</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            <CheckCheck size={15} />Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</div>
      ) : notifications.length === 0 ? (
        <div className="card" style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
          <Bell size={36} style={{ color: 'var(--text-tertiary)', opacity: 0.3, marginBottom: 16 }} />
          <h3 style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No notifications yet</h3>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem', marginTop: 4 }}>New updates from your wholesaler will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {notifications.map(n => (
            <div
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className="card"
              style={{
                padding: 'var(--space-4) var(--space-5)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 'var(--space-4)',
                cursor: !n.read ? 'pointer' : 'default',
                background: !n.read ? 'rgba(220,38,38,0.02)' : 'var(--bg-surface)',
                borderLeft: !n.read ? `3px solid ${typeColor[n.type] || 'var(--color-info)'}` : '3px solid transparent',
                transition: 'all var(--duration-fast)',
              }}
              onMouseEnter={e => { if (!n.read) e.currentTarget.style.background = 'var(--bg-surface-hover)'; }}
              onMouseLeave={e => { if (!n.read) e.currentTarget.style.background = 'rgba(220,38,38,0.02)'; }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: typeBg[n.type] || 'var(--color-info-bg)', color: typeColor[n.type] || 'var(--color-info)', flexShrink: 0 }}>
                {typeIcon[n.type]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)', marginBottom: 4 }}>
                  <h3 style={{ fontSize: '0.875rem', fontWeight: n.read ? 500 : 700 }}>{n.title}</h3>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', flexShrink: 0 }}>{new Date(n.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                </div>
                {n.message && <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.message}</p>}
              </div>
              {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeColor[n.type] || 'var(--color-info)', flexShrink: 0, marginTop: 6 }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
