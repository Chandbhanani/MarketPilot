'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Search, Plus, CreditCard } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import Badge from '@/components/ui/Badge';
import StatCard from '@/components/ui/StatCard';
import PaymentModal from '@/components/ui/PaymentModal';
import Link from 'next/link';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const PAGE_SIZE = 10;

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'error' | 'neutral'; label: string }> = {
  pending: { variant: 'warning', label: 'Pending' },
  processing: { variant: 'neutral', label: 'Processing' },
  shipped: { variant: 'neutral', label: 'Shipped' },
  delivered: { variant: 'success', label: 'Delivered' },
  cancelled: { variant: 'error', label: 'Cancelled' },
};

export default function RetailerOrdersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [paidOrders, setPaidOrders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [payTarget, setPayTarget] = useState<any | null>(null);

  const loadOrders = useCallback(async (retailerId: string) => {
    const { data: ordersData } = await supabase.from('orders').select('*').eq('retailer_id', retailerId).order('created_at', { ascending: false });
    setOrders(ordersData || []);

    // Check which delivered orders have had balance paid
    if (ordersData?.length) {
      const deliveredIds = ordersData.filter(o => o.status === 'delivered').map(o => o.id);
      if (deliveredIds.length) {
        const { data: balancePaid } = await supabase.from('payments')
          .select('order_id')
          .in('order_id', deliveredIds)
          .eq('payment_type', 'balance')
          .eq('status', 'completed');
        if (balancePaid) setPaidOrders(new Set(balancePaid.map((p: any) => p.order_id)));
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUser(session);
    loadOrders(session.id);
  }, [router, loadOrders]);

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    return (!search || o.id.toLowerCase().includes(q)) && (statusFilter === 'all' || o.status === statusFilter);
  }).sort((a, b) => {
    const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
    return sortDir === 'asc' ? diff : -diff;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalAmount = orders.reduce((a, o) => a + Number(o.amount), 0);
  const pending = orders.filter(o => o.status === 'pending').length;
  const delivered = orders.filter(o => o.status === 'delivered').length;
  const pendingBalance = orders.filter(o => o.status === 'delivered' && !paidOrders.has(o.id)).length;

  return (
    <>
      {/* Balance Payment Modal */}
      {payTarget && (
        <PaymentModal
          orderId={payTarget.id}
          orderAmount={Number(payTarget.amount)}
          paymentType="balance"
          retailerId={user?.id}
          retailerName={user?.company_name}
          onSuccess={() => {
            setPayTarget(null);
            if (user) loadOrders(user.id);
          }}
          onClose={() => setPayTarget(null)}
        />
      )}

      <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Orders</h1>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              All orders placed with {user?.wholesaler_name || 'the wholesaler'}
            </p>
          </div>
          <Link href="/retailer/orders/new">
            <button className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
              <Plus size={16} /> Place New Order
            </button>
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
          <StatCard title="Total Orders" value={loading ? '…' : orders.length} icon={<ShoppingCart size={20} style={{ color: 'var(--color-info)' }} />} />
          <StatCard title="Pending" value={loading ? '…' : pending} icon={<ShoppingCart size={20} style={{ color: 'var(--color-warning)' }} />} />
          <StatCard title="Delivered" value={loading ? '…' : delivered} icon={<ShoppingCart size={20} style={{ color: 'var(--color-success)' }} />} />
          <StatCard
            title="Balance Due"
            value={loading ? '…' : pendingBalance}
            sub={pendingBalance > 0 ? 'Tap order to pay' : 'All settled'}
            icon={<CreditCard size={20} style={{ color: pendingBalance > 0 ? 'var(--color-error)' : 'var(--color-success)' }} />}
          />
        </div>

        {/* Balance due banner */}
        {pendingBalance > 0 && !loading && (
          <div style={{ padding: '14px 20px', borderRadius: 'var(--radius-lg)', background: 'rgba(220,38,38,0.04)', border: '1px solid rgba(220,38,38,0.18)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <CreditCard size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '0.875rem' }}>
                {pendingBalance} order{pendingBalance > 1 ? 's' : ''} delivered — balance payment pending
              </span>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginLeft: 8 }}>
                Click "Pay Balance" on delivered orders below.
              </span>
            </div>
          </div>
        )}

        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
              <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search orders…"
                style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
                onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
            </div>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              style={{ padding: '7px 12px', fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' }}>
              <option value="all">All Status</option>
              {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                <option key={s} value={s}>{statusConfig[s].label}</option>
              ))}
            </select>
            <button onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              Date {sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                  {['Order ID', 'Date', 'Items', 'Amount', 'Advance Paid', 'Status', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
                    <ShoppingCart size={36} style={{ color: 'var(--text-tertiary)', marginBottom: 12, opacity: 0.3 }} />
                    <p style={{ color: 'var(--text-tertiary)', marginBottom: 12 }}>No orders found.</p>
                    <Link href="/retailer/orders/new" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>Place your first order →</Link>
                  </td></tr>
                ) : paginated.map(order => {
                  const isDelivered = order.status === 'delivered';
                  const balancePaid = paidOrders.has(order.id);
                  return (
                    <tr key={order.id} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)', background: isDelivered && !balancePaid ? 'rgba(220,38,38,0.01)' : 'transparent' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                      onMouseLeave={e => (e.currentTarget.style.background = isDelivered && !balancePaid ? 'rgba(220,38,38,0.01)' : 'transparent')}>
                      <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{order.id}</td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{order.items} items</td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{fmt(Number(order.amount))}</td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-success)' }}>✓ {fmt(Number(order.amount) * 0.5)}</span>
                      </td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[order.status]?.variant} dot>{statusConfig[order.status]?.label}</Badge></td>
                      <td style={{ padding: 'var(--space-3) var(--space-4)', whiteSpace: 'nowrap' }}>
                        {isDelivered && !balancePaid && (
                          <button onClick={() => setPayTarget(order)} className="gradient-bg"
                            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', fontSize: '0.75rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 2px 8px rgba(220,38,38,0.25)' }}>
                            <CreditCard size={12} /> Pay Balance {fmt(Number(order.amount) * 0.5)}
                          </button>
                        )}
                        {isDelivered && balancePaid && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>✓ Fully Paid</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1 }}><ChevronLeft size={15} /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={p === page ? 'gradient-bg' : ''} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', border: 'none', cursor: 'pointer', color: p === page ? '#fff' : 'var(--text-secondary)', background: p === page ? undefined : 'transparent' }}>{p}</button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1 }}><ChevronRight size={15} /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
