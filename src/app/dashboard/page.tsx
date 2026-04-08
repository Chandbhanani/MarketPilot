'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  IndianRupee, ShoppingCart, AlertTriangle, Tag,
  Users, Package, Clock, TrendingUp, ArrowUpRight,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import SalesChart from '@/components/dashboard/SalesChart';
import { supabase } from '@/lib/supabase';
import { lowStockItems, topRetailers, formatCurrency, formatNumber } from '@/lib/data/dashboard-data';

const statusVariant: Record<string, 'warning' | 'info' | 'primary' | 'success' | 'error' | 'neutral'> = {
  pending: 'warning', processing: 'warning', confirmed: 'info', packed: 'primary',
  shipped: 'info', dispatched: 'info', delivered: 'success', cancelled: 'error',
};

interface OrderRow { id: string; retailer: string; date: string; amount: number; items: number; status: string; }

export default function DashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [activeSchemes, setActiveSchemes] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    async function loadData() {
      const [ordersRes, schemesRes] = await Promise.all([
        supabase.from('orders').select('*').order('date', { ascending: false }),
        supabase.from('schemes').select('id').eq('status', 'active'),
      ]);
      if (ordersRes.data) {
        const all = ordersRes.data as OrderRow[];
        setOrders(all.slice(0, 5));
        setTotalOrders(all.length);
        setTotalRevenue(all.reduce((a, o) => a + Number(o.amount), 0));
        setPendingCount(all.filter(o => o.status === 'pending' || o.status === 'processing').length);
      }
      if (schemesRes.data) setActiveSchemes(schemesRes.data.length);
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

      {/* Header */}
      <div style={{ marginBottom: 'var(--space-2)' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Dashboard</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
          Welcome back! Here's your business overview for {today}.
        </p>
      </div>

      {/* Primary KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total Revenue" value={loading ? '…' : formatCurrency(totalRevenue)} icon={<IndianRupee size={18} style={{ color: '#fff' }} />} trend={{ value: 12.5, label: 'vs yesterday' }} gradient />
        <StatCard title="Pending Orders" value={loading ? '…' : String(pendingCount)} icon={<Clock size={18} style={{ color: 'var(--color-warning)' }} />} trend={{ value: -3.2, label: 'vs last week' }} />
        <StatCard title="Total Orders" value={loading ? '…' : String(totalOrders)} icon={<ShoppingCart size={18} style={{ color: 'var(--color-info)' }} />} trend={{ value: 8, label: 'all time' }} />
        <StatCard title="Low Stock Alerts" value={String(lowStockItems.filter(i => i.currentStock <= i.minStock).length)} icon={<AlertTriangle size={18} style={{ color: 'var(--color-error)' }} />} />
      </div>

      {/* Secondary KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Monthly Revenue" value={loading ? '…' : formatCurrency(totalRevenue)} icon={<TrendingUp size={18} style={{ color: 'var(--color-success)' }} />} trend={{ value: 9.1, label: 'vs last month' }} />
        <StatCard title="Active Schemes" value={loading ? '…' : String(activeSchemes)} icon={<Tag size={18} style={{ color: '#7c3aed' }} />} />
        <StatCard title="Total Retailers" value={formatNumber(topRetailers.length)} icon={<Users size={18} style={{ color: 'var(--color-info)' }} />} trend={{ value: 4, label: 'this month' }} />
        <StatCard title="Total Products" value={formatNumber(lowStockItems.length + 120)} icon={<Package size={18} style={{ color: '#8b5cf6' }} />} />
      </div>

      {/* Sales Chart + Top Retailers */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-5)' }}>
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <div>
              <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Sales Overview</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>Revenue trend over time</p>
            </div>
          </div>
          <SalesChart />
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Top Retailers</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>By total sales volume</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {topRetailers.map((retailer, idx) => (
              <div key={retailer.name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', transition: 'background var(--duration-fast)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-primary)')}>
                <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: idx === 0 ? 'var(--gradient-primary)' : 'var(--bg-surface-hover)', color: idx === 0 ? '#fff' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 700, flexShrink: 0 }}>
                  {idx + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{retailer.name}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>{retailer.orders} orders</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{formatCurrency(retailer.totalSales)}</div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 500, color: retailer.trend > 0 ? 'var(--color-success)' : 'var(--color-error)' }}>
                    {retailer.trend > 0 ? '+' : ''}{retailer.trend}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-5)' }}>

        {/* Recent Orders — LIVE */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <div>
              <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Recent Orders</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>Latest 5 orders</p>
            </div>
            <button onClick={() => router.push('/orders')} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
              View all <ArrowUpRight size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>Loading orders…</div>
            ) : orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
                No orders yet. <button onClick={() => router.push('/orders')} style={{ color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Create one →</button>
              </div>
            ) : orders.map(order => (
              <div key={order.id} onClick={() => router.push('/orders')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', transition: 'background var(--duration-fast)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-primary)')}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{order.id}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>
                    {order.retailer} · {new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{formatCurrency(Number(order.amount))}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>{order.items} items</div>
                  </div>
                  <Badge variant={statusVariant[order.status] || 'neutral'} dot>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <div>
              <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Low Stock Alerts</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>{lowStockItems.length} items need restocking</p>
            </div>
            <button onClick={() => router.push('/inventory')} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
              View all <ArrowUpRight size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {lowStockItems.slice(0, 5).map(item => {
              const pct = Math.round((item.currentStock / item.minStock) * 100);
              const critical = pct <= 25;
              return (
                <div key={item.id} style={{ padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                    <div>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{item.name}</div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 1 }}>{item.sku} · {item.category}</div>
                    </div>
                    <Badge variant={critical ? 'error' : 'warning'}>{item.currentStock} / {item.minStock}</Badge>
                  </div>
                  <div style={{ width: '100%', height: 4, borderRadius: 'var(--radius-full)', background: 'var(--border-default)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 'var(--radius-full)', width: `${Math.min(pct, 100)}%`, background: critical ? 'var(--color-error)' : 'var(--color-warning)', transition: 'width 0.5s' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
