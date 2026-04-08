'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart, CreditCard, TrendingUp, Package,
  AlertTriangle, Plus, ArrowRight, Clock, CheckCircle2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import Badge from '@/components/ui/Badge';
import StatCard from '@/components/ui/StatCard';
import Link from 'next/link';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'error' | 'neutral'; label: string }> = {
  pending: { variant: 'warning', label: 'Pending' },
  processing: { variant: 'neutral', label: 'Processing' },
  shipped: { variant: 'neutral', label: 'Shipped' },
  delivered: { variant: 'success', label: 'Delivered' },
  cancelled: { variant: 'error', label: 'Cancelled' },
};

export default function RetailerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [stock, setStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUser(session);
    loadData(session.id, session.wholesaler_id);
  }, [router]);

  const loadData = async (retailerId: string, wholesalerId?: string) => {
    const schemesQuery = wholesalerId
      ? supabase.from('schemes').select('*').eq('status', 'active').eq('wholesaler_id', wholesalerId).limit(3)
      : supabase.from('schemes').select('*').eq('status', 'active').limit(3);

    const [{ data: ordersData }, { data: paymentsData }, { data: schemesData }, { data: stockData }] = await Promise.all([
      supabase.from('orders').select('*').eq('retailer_id', retailerId).order('created_at', { ascending: false }).limit(5),
      supabase.from('invoices').select('*').eq('retailer_id', retailerId).eq('status', 'unpaid').order('date', { ascending: false }),
      schemesQuery,
      supabase.from('retailer_stock').select('*').eq('retailer_id', retailerId).order('qty', { ascending: true }).limit(5),
    ]);
    setOrders(ordersData || []);
    setPayments(paymentsData || []);
    setSchemes(schemesData || []);
    setStock(stockData || []);
    setLoading(false);
  };

  const totalOrders = orders.length;
  const pendingAmount = payments.filter(p => p.status === 'pending').reduce((a, p) => a + Number(p.amount), 0);
  const lowStock = stock.filter(s => s.qty <= s.reorder_level);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>
            {greeting()}, {user?.company_name?.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Here&apos;s your business summary{user?.wholesaler_name ? ` — buying from ${user.wholesaler_name}` : ' for today'}
          </p>
        </div>
        <Link href="/retailer/orders/new">
          <button className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
            <Plus size={16} /> Place New Order
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard
          title="Total Orders"
          value={loading ? '…' : totalOrders}
          icon={<ShoppingCart size={20} style={{ color: 'var(--color-info)' }} />}
          sub="This account"
        />
        <StatCard
          title="Pending Payments"
          value={loading ? '…' : fmt(pendingAmount)}
          icon={<Clock size={20} style={{ color: 'var(--color-warning)' }} />}
          sub={`${payments.filter(p => p.status === 'pending').length} invoices pending`}
        />
        <StatCard
          title="Active Schemes"
          value={loading ? '…' : schemes.length}
          icon={<TrendingUp size={20} style={{ color: 'var(--color-success)' }} />}
          sub="Offers available"
        />
        <StatCard
          title="Low Stock Items"
          value={loading ? '…' : lowStock.length}
          icon={<AlertTriangle size={20} style={{ color: lowStock.length > 0 ? 'var(--color-error)' : 'var(--color-success)' }} />}
          sub={lowStock.length > 0 ? 'Needs reorder' : 'All stocked up'}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        {/* Recent Orders */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '0.9375rem' }}>Recent Orders</h2>
            <Link href="/retailer/orders" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {loading ? (
            <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading…</div>
          ) : orders.length === 0 ? (
            <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
              <ShoppingCart size={32} style={{ color: 'var(--text-tertiary)', marginBottom: 12, opacity: 0.4 }} />
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>No orders yet.</p>
              <Link href="/retailer/orders/new" style={{ color: 'var(--color-primary)', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none' }}>Place your first order →</Link>
            </div>
          ) : (
            <div>
              {orders.map((order) => (
                <div key={order.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'monospace' }}>{order.id}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · {order.items} items</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>{fmt(Number(order.amount))}</span>
                    <Badge variant={statusConfig[order.status]?.variant} dot>{statusConfig[order.status]?.label}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Schemes + Low Stock */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Active Schemes */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '0.9375rem' }}>Active Offers</h2>
              <Link href="/retailer/schemes" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                View all <ArrowRight size={13} />
              </Link>
            </div>
            {loading ? (
              <div style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading…</div>
            ) : schemes.length === 0 ? (
              <div style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>No active schemes</div>
            ) : (
              <div>
                {schemes.map(scheme => (
                  <div key={scheme.id} style={{ padding: 'var(--space-3) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{scheme.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>{scheme.description || scheme.type}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alert */}
          {lowStock.length > 0 && (
            <div className="card" style={{ overflow: 'hidden', border: '1px solid rgba(220,38,38,0.2)', background: 'rgba(220,38,38,0.02)' }}>
              <div style={{ padding: 'var(--space-3) var(--space-5)', borderBottom: '1px solid rgba(220,38,38,0.1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} style={{ color: 'var(--color-error)' }} />
                <h2 style={{ fontSize: '0.875rem', color: 'var(--color-error)' }}>Low Stock Alert</h2>
              </div>
              {lowStock.slice(0, 3).map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-2) var(--space-5)', borderBottom: '1px solid rgba(220,38,38,0.06)' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{item.product_name}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-error)', padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--color-error-bg)' }}>{item.qty} {item.unit} left</span>
                </div>
              ))}
              <div style={{ padding: 'var(--space-3) var(--space-5)' }}>
                <Link href="/retailer/orders/new" style={{ fontSize: '0.8125rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>Order Restock →</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
