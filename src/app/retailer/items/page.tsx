'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { History, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import StatCard from '@/components/ui/StatCard';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function RetailerItemsPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    loadData(session.id);
  }, [router]);

  const loadData = async (retailerId: string) => {
    const { data } = await supabase
      .from('order_items')
      .select('*, orders!inner(retailer_id, date, status)')
      .eq('orders.retailer_id', retailerId)
      .order('created_at', { ascending: false });

    // Aggregate by product
    const aggregated: Record<string, any> = {};
    (data || []).forEach((item: any) => {
      if (!aggregated[item.product_name]) {
        aggregated[item.product_name] = {
          product_name: item.product_name,
          unit: item.unit,
          total_qty: 0,
          total_amount: 0,
          order_count: 0,
          last_ordered: item.orders?.date || item.created_at,
          gst_rate: item.gst_rate,
        };
      }
      aggregated[item.product_name].total_qty += Number(item.qty);
      aggregated[item.product_name].total_amount += Number(item.total_amount);
      aggregated[item.product_name].order_count += 1;
      const date = item.orders?.date || item.created_at;
      if (date > aggregated[item.product_name].last_ordered) {
        aggregated[item.product_name].last_ordered = date;
      }
    });

    setItems(Object.values(aggregated).sort((a, b) => b.total_qty - a.total_qty));
    setLoading(false);
  };

  const filtered = items.filter(i => !search || i.product_name.toLowerCase().includes(search.toLowerCase()));
  const totalSpend = items.reduce((a, i) => a + Number(i.total_amount), 0);
  const uniqueProducts = items.length;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Item History</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>All products you&apos;ve ever ordered — aggregated view</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Unique Products" value={loading ? '…' : uniqueProducts} icon={<History size={20} style={{ color: 'var(--color-info)' }} />} />
        <StatCard title="Total Spend" value={loading ? '…' : fmt(totalSpend)} icon={<History size={20} style={{ color: 'var(--color-success)' }} />} />
        <StatCard title="Most Ordered" value={loading ? '…' : items[0]?.product_name?.split(' ').slice(0, 2).join(' ') || '—'} icon={<History size={20} style={{ color: 'var(--color-warning)' }} />} />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {['Product', 'Total Qty', 'Times Ordered', 'Total Spend', 'GST Rate', 'Last Ordered'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No item history found. Start by placing an order!</td></tr>
              ) : filtered.map(item => (
                <tr key={item.product_name} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{item.product_name}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{item.total_qty} {item.unit}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{item.order_count}×</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 700 }}>{fmt(item.total_amount)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--color-info-bg)', color: 'var(--color-info)', fontSize: '0.75rem', fontWeight: 600 }}>{item.gst_rate}%</span>
                  </td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(item.last_ordered).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
