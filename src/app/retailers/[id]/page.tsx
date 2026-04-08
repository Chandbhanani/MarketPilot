'use client';

import { useState } from 'react';
import {
  ArrowLeft, Phone, Mail, MapPin, CreditCard,
  ShoppingCart, IndianRupee, Calendar, TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import Badge from '@/components/ui/Badge';
import {
  retailers, sampleRetailerOrders, sampleRetailerPayments,
  monthlyPurchaseData, formatCurrency, formatDate,
} from '@/lib/data/retailer-data';

type Tab = 'orders' | 'payments' | 'analytics';

const orderStatus = { pending: 'warning', confirmed: 'info', packed: 'primary', dispatched: 'info', delivered: 'success', cancelled: 'error' } as const;
const payBadge = { excellent: 'success', good: 'info', average: 'warning', poor: 'error' } as const;

export default function RetailerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const [activeTab, setActiveTab] = useState<Tab>('orders');

  // In a real app this would use the id to fetch data
  const retailer = retailers[0]; // Demo: always show first retailer

  const creditPct = Math.round((retailer.outstandingBalance / retailer.creditLimit) * 100);

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

      {/* Back link */}
      <Link href="/retailers" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
        <ArrowLeft size={15} /> Back to Retailers
      </Link>

      {/* Profile Header */}
      <div className="card" style={{ padding: 'var(--space-6)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-6)' }}>
          {/* Avatar */}
          <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-lg)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {retailer.businessName.split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </div>
          {/* Info */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-1)' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{retailer.businessName}</h1>
              <Badge variant={retailer.status === 'active' ? 'success' : retailer.status === 'blocked' ? 'error' : 'neutral'} dot>
                {retailer.status.charAt(0).toUpperCase() + retailer.status.slice(1)}
              </Badge>
              <Badge variant={payBadge[retailer.paymentBehavior]}>
                {retailer.paymentBehavior.charAt(0).toUpperCase() + retailer.paymentBehavior.slice(1)} Payer
              </Badge>
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
              Owner: {retailer.ownerName} · GST: {retailer.gstNumber}
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-5)', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone size={13} /> {retailer.phone}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={13} /> {retailer.email}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {retailer.address}, {retailer.city}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { icon: <IndianRupee size={16} style={{ color: 'var(--color-success)' }} />, label: 'Total Purchases', value: formatCurrency(retailer.totalPurchases), bg: 'var(--color-success-bg)' },
          { icon: <ShoppingCart size={16} style={{ color: 'var(--color-info)' }} />, label: 'Total Orders', value: String(retailer.totalOrders), bg: 'var(--color-info-bg)', sub: `Avg: ${formatCurrency(retailer.avgOrderValue)}` },
          { icon: <CreditCard size={16} style={{ color: creditPct > 80 ? 'var(--color-error)' : 'var(--color-warning)' }} />, label: 'Outstanding', value: formatCurrency(retailer.outstandingBalance), bg: creditPct > 80 ? 'var(--color-error-bg)' : 'var(--color-warning-bg)', sub: `of ${formatCurrency(retailer.creditLimit)} limit (${creditPct}%)` },
          { icon: <Calendar size={16} style={{ color: '#7c3aed' }} />, label: 'Member Since', value: formatDate(retailer.joinDate), bg: '#f5f3ff' },
        ].map((item) => (
          <div key={item.label} className="card" style={{ padding: 'var(--space-4)', display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
            <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 2 }}>{item.value}</div>
              {'sub' in item && item.sub && <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 2 }}>{item.sub}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border-default)' }}>
        {([
          { id: 'orders' as Tab, label: 'Order History', icon: <ShoppingCart size={15} /> },
          { id: 'payments' as Tab, label: 'Payments', icon: <CreditCard size={15} /> },
          { id: 'analytics' as Tab, label: 'Analytics', icon: <TrendingUp size={15} /> },
        ]).map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 'var(--space-3) var(--space-5)', fontSize: '0.8125rem', fontWeight: activeTab === tab.id ? 600 : 400, color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', borderBottom: `2px solid ${activeTab === tab.id ? 'var(--color-primary)' : 'transparent'}`, marginBottom: -1 }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {['Order ID', 'Date', 'Amount', 'Items', 'Status'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sampleRetailerOrders.map((o) => (
                <tr key={o.id} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{o.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{formatDate(o.date)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{formatCurrency(o.amount)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{o.items} items</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <Badge variant={orderStatus[o.status]} dot>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {['Payment ID', 'Date', 'Amount', 'Method', 'Reference'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sampleRetailerPayments.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{p.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{formatDate(p.date)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500, color: 'var(--color-success)' }}>+{formatCurrency(p.amount)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface-hover)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.method}</span>
                  </td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{p.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-5)' }}>
          {/* Purchase Trend Chart */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 'var(--space-1)' }}>Purchase Trend</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-5)' }}>Monthly purchase volume</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyPurchaseData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 6px rgba(0,0,0,0.06)', fontSize: 12, padding: '8px 12px' }} />
                <Area type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={2} fill="url(#purchaseFill)" dot={{ r: 3, fill: '#2563eb', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Key Stats */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 'var(--space-1)' }}>Retailer Analytics</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-5)' }}>Key performance metrics</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {[
                { label: 'Purchase Frequency', value: '3.2 orders/month', detail: 'Higher than average' },
                { label: 'Avg Order Value', value: formatCurrency(retailer.avgOrderValue), detail: `${retailer.totalOrders} total orders` },
                { label: 'Avg Payment Cycle', value: '12 days', detail: 'Within credit terms' },
                { label: 'Credit Utilization', value: `${creditPct}%`, detail: `${formatCurrency(retailer.outstandingBalance)} of ${formatCurrency(retailer.creditLimit)}` },
                { label: 'Preferred Categories', value: 'Grocery, Snacks', detail: '65% of total orders' },
              ].map((stat) => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 1 }}>{stat.detail}</div>
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
