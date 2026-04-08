'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tag, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import Badge from '@/components/ui/Badge';

export default function RetailerSchemesPage() {
  const router = useRouter();
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    // Only show schemes from the linked wholesaler
    const q = supabase.from('schemes').select('*').in('status', ['active', 'scheduled']).order('validity', { ascending: true });
    const filtered = session.wholesaler_id ? q.eq('wholesaler_id', session.wholesaler_id) : q;
    filtered.then(({ data }) => { setSchemes(data || []); setLoading(false); });
  }, [router]);

  const typeColors: Record<string, string> = { discount: '#2563eb', 'buy-get': '#059669', cashback: '#d97706' };
  const typeIcons: Record<string, string> = { discount: '%', 'buy-get': '🎁', cashback: '💰' };

  const active = schemes.filter(s => s.status === 'active');
  const scheduled = schemes.filter(s => s.status === 'scheduled');

  const SchemeCard = ({ scheme }: { scheme: any }) => (
    <div className="card card-interactive" style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${typeColors[scheme.type]}18`, fontSize: '1.1rem', fontWeight: 700, color: typeColors[scheme.type] }}>
          {typeIcons[scheme.type]}
        </div>
        <Badge variant={scheme.status === 'active' ? 'success' : 'warning'} dot>
          {scheme.status === 'active' ? 'Active' : 'Upcoming'}
        </Badge>
      </div>
      <div>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 4 }}>{scheme.name}</h3>
        {scheme.description && <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{scheme.description}</p>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-default)' }}>
        <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: 'var(--radius-full)', background: `${typeColors[scheme.type]}15`, color: typeColors[scheme.type], fontWeight: 600, textTransform: 'capitalize' }}>{scheme.type}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={12} />Valid till {new Date(scheme.validity).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Offers & Schemes</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Active promotions and upcoming deals from your wholesaler</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</div>
      ) : schemes.length === 0 ? (
        <div className="card" style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
          <Tag size={36} style={{ color: 'var(--text-tertiary)', opacity: 0.3, marginBottom: 16 }} />
          <h3 style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No active schemes currently</h3>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem', marginTop: 4 }}>Check back later for new offers from your wholesaler.</p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }} />
                Active ({active.length})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
                {active.map(s => <SchemeCard key={s.id} scheme={s} />)}
              </div>
            </div>
          )}
          {scheduled.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-warning)', display: 'inline-block' }} />
                Coming Soon ({scheduled.length})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
                {scheduled.map(s => <SchemeCard key={s.id} scheme={s} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
