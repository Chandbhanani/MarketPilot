'use client';

import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  IndianRupee,
  ArrowUpRight,
  Star,
  Package,
  Activity
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import { reportStats, formatCurrency } from '@/lib/data/mock-data';

// Simple bar chart using inline CSS
const BAR_DATA = [
  { label: 'Oct', value: 320000, color: 'var(--color-primary)' },
  { label: 'Nov', value: 410000, color: 'var(--color-primary)' },
  { label: 'Dec', value: 520000, color: 'var(--color-primary)' },
  { label: 'Jan', value: 390000, color: 'var(--color-primary)' },
  { label: 'Feb', value: 480000, color: 'var(--color-primary)' },
  { label: 'Mar', value: 580000, color: 'var(--color-primary)' },
];

const maxBar = Math.max(...BAR_DATA.map(d => d.value));

const CATEGORY_DATA = [
  { label: 'Beverages', pct: 38, color: '#dc2626' },
  { label: 'Snacks', pct: 22, color: '#ea580c' },
  { label: 'Personal Care', pct: 17, color: '#7c3aed' },
  { label: 'Dairy', pct: 14, color: '#2563eb' },
  { label: 'Others', pct: 9, color: '#9ca3af' },
];

const TOP_RETAILERS = [
  { name: 'City Supermarket', orders: 45, value: 380000 },
  { name: 'Modern Retailers', orders: 38, value: 290000 },
  { name: 'Daily Needs', orders: 31, value: 175000 },
  { name: 'Green Groceries', orders: 22, value: 120000 },
];

export default function ReportsPage() {
  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Reports & Analytics</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
            Business insights and key performance indicators
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <select
            style={{
              padding: '7px 28px 7px 10px', fontSize: '0.8125rem',
              border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface)', cursor: 'pointer', outline: 'none'
            }}
          >
            <option>Last 6 Months</option>
            <option>Last 3 Months</option>
            <option>This Month</option>
          </select>
          <button
            className="gradient-bg"
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)',
              border: 'none', color: '#fff', cursor: 'pointer'
            }}
          >
            <ArrowUpRight size={15} /> Export
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard
          title="Total Revenue"
          value={formatCurrency(reportStats.totalRevenue)}
          icon={<IndianRupee size={20} style={{ color: '#fff' }} />}
          trend={{ value: reportStats.growth, label: 'vs prev period' }}
          gradient
        />
        <StatCard
          title="Active Retailers"
          value={reportStats.activeRetailers}
          icon={<Users size={20} style={{ color: 'var(--color-info)' }} />}
          trend={{ value: 6, label: 'new this month' }}
        />
        <StatCard
          title="Avg Order Value"
          value={formatCurrency(reportStats.avgOrderValue)}
          icon={<ShoppingCart size={20} style={{ color: 'var(--color-success)' }} />}
          trend={{ value: 3, label: 'from last period' }}
        />
        <StatCard
          title="Top Category"
          value={reportStats.topCategory}
          icon={<Star size={20} style={{ color: '#f59e0b' }} />}
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-4)' }}>
        {/* Revenue Bar Chart */}
        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <div>
              <h2 style={{ fontSize: '0.9375rem' }}>Revenue Over Time</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>Monthly revenue trend</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>
              <TrendingUp size={14} /> +{reportStats.growth}%
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-3)', height: 160 }}>
            {BAR_DATA.map((bar) => {
              const heightPct = (bar.value / maxBar) * 100;
              return (
                <div key={bar.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>
                    {(bar.value / 1000).toFixed(0)}K
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: `${heightPct}%`,
                      background: 'var(--gradient-primary)',
                      borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                      transition: 'all var(--duration-slow)',
                      minHeight: 4,
                    }}
                  />
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{bar.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: '0.9375rem', marginBottom: 'var(--space-2)' }}>Category Breakdown</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>By revenue share</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {CATEGORY_DATA.map((cat) => (
              <div key={cat.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{cat.label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{cat.pct}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 'var(--radius-full)', background: 'var(--bg-primary)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${cat.pct}%`,
                      background: cat.color,
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 1s var(--ease-out)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Retailers */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Activity size={16} style={{ color: 'var(--color-primary)' }} />
          <h2 style={{ fontSize: '0.9375rem' }}>Top Retailers by Revenue</h2>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
              {['#', 'Retailer', 'Orders', 'Revenue', 'Share'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-5)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TOP_RETAILERS.map((r, idx) => {
              const totalValue = TOP_RETAILERS.reduce((a, b) => a + b.value, 0);
              const share = ((r.value / totalValue) * 100).toFixed(1);
              return (
                <tr
                  key={r.name}
                  style={{ borderBottom: idx < TOP_RETAILERS.length - 1 ? '1px solid var(--border-default)' : 'none', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: 'var(--space-3) var(--space-5)', color: 'var(--text-tertiary)', fontWeight: 600 }}>{idx + 1}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-5)', fontWeight: 500 }}>{r.name}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-5)', color: 'var(--text-secondary)' }}>{r.orders}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-5)', fontWeight: 600 }}>{formatCurrency(r.value)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-5)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <div style={{ flex: 1, height: 6, borderRadius: 'var(--radius-full)', background: 'var(--bg-primary)', maxWidth: 80 }}>
                        <div style={{ height: '100%', width: `${share}%`, background: 'var(--gradient-primary)', borderRadius: 'var(--radius-full)' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{share}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
