import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  sub?: string;
  trend?: {
    value: number;
    label: string;
  };
  gradient?: boolean;
}

export default function StatCard({ title, value, icon, sub, trend, gradient = false }: StatCardProps) {
  const isPositive = trend && trend.value > 0;

  return (
    <div
      className={gradient ? 'gradient-bg' : 'card'}
      style={{
        padding: 'var(--space-5)',
        borderRadius: 'var(--radius-lg)',
        position: 'relative',
        overflow: 'hidden',
        ...(gradient ? { color: '#fff' } : {}),
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-md)',
          background: gradient ? 'rgba(255,255,255,0.15)' : 'var(--bg-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 'var(--space-4)',
        }}
      >
        {icon}
      </div>

      {/* Title */}
      <div
        style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          color: gradient ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)',
          marginBottom: 'var(--space-1)',
          textTransform: 'uppercase',
          letterSpacing: '0.03em',
        }}
      >
        {title}
      </div>

      {/* Value */}
      <div
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          letterSpacing: '-0.025em',
          lineHeight: 1.2,
          marginBottom: (sub || trend) ? 'var(--space-2)' : 0,
        }}
      >
        {value}
      </div>

      {/* Sub text */}
      {sub && (
        <div style={{ fontSize: '0.75rem', color: gradient ? 'rgba(255,255,255,0.6)' : 'var(--text-tertiary)', marginBottom: trend ? 'var(--space-2)' : 0 }}>
          {sub}
        </div>
      )}

      {/* Trend */}
      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '0.75rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              padding: '2px 6px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 500,
              background: gradient
                ? 'rgba(255,255,255,0.18)'
                : isPositive
                ? 'var(--color-success-bg)'
                : 'var(--color-error-bg)',
              color: gradient
                ? '#fff'
                : isPositive
                ? 'var(--color-success-text)'
                : 'var(--color-error-text)',
            }}
          >
            {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {isPositive ? '+' : ''}{trend.value}%
          </span>
          <span style={{ color: gradient ? 'rgba(255,255,255,0.55)' : 'var(--text-tertiary)' }}>
            {trend.label}
          </span>
        </div>
      )}

      {/* Decorative */}
      {gradient && (
        <div
          style={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
          }}
        />
      )}
    </div>
  );
}
