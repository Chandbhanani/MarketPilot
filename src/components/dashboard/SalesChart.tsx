'use client';

import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { dailySalesData, monthlySalesData, formatCurrency } from '@/lib/data/dashboard-data';

type Period = 'daily' | 'monthly';

export default function SalesChart() {
  const [period, setPeriod] = useState<Period>('daily');
  const data = period === 'daily' ? dailySalesData : monthlySalesData;

  return (
    <div>
      {/* Toggle */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 'var(--space-5)', background: 'var(--bg-primary)', padding: 3, borderRadius: 'var(--radius-md)', width: 'fit-content' }}>
        {(['daily', 'monthly'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            style={{
              padding: '6px 14px',
              fontSize: '0.75rem',
              fontWeight: 500,
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: `all var(--duration-fast)`,
              ...(p === period
                ? { background: 'var(--bg-surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-xs)' }
                : { background: 'transparent', color: 'var(--text-secondary)' }),
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val: number) => `₹${(val / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-md)',
              fontSize: 12,
              padding: '8px 12px',
            }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={((value: number) => [formatCurrency(value), 'Revenue']) as any}
            labelStyle={{ fontWeight: 600, marginBottom: 2, fontSize: 12 }}
          />
          <Area
            type="monotone"
            dataKey="sales"
            stroke="#dc2626"
            strokeWidth={2}
            fill="url(#salesFill)"
            dot={{ r: 2.5, fill: '#dc2626', strokeWidth: 0 }}
            activeDot={{ r: 4, fill: '#dc2626', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
