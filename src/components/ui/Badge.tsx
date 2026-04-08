import { clsx } from 'clsx';

type BadgeVariant = 'success' | 'warning' | 'error' | 'neutral' | 'info' | 'primary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
  dotLarge?: boolean;
  dotXL?: boolean;
}

const styles: Record<BadgeVariant, { bg: string; color: string; dot: string }> = {
  success: { bg: 'var(--color-success-bg)', color: 'var(--color-success-text)', dot: 'var(--color-success)' },
  warning: { bg: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', dot: 'var(--color-warning)' },
  error:   { bg: 'var(--color-error-bg)',   color: 'var(--color-error-text)',   dot: 'var(--color-error)' },
  neutral: { bg: 'var(--color-neutral-bg)', color: 'var(--color-neutral-text)', dot: 'var(--color-neutral)' },
  info:    { bg: 'var(--color-info-bg)',     color: 'var(--color-info-text)',     dot: 'var(--color-info)' },
  primary: { bg: 'var(--color-primary-bg)',    color: 'var(--color-primary-text)',    dot: 'var(--color-primary)' },
};

export default function Badge({ children, variant = 'neutral', className, dot = false, dotLarge = false, dotXL = false }: BadgeProps) {
  const s = styles[variant];
  const dotSize = dotXL ? 10 : dotLarge ? 8 : 5;
  
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 12px',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.75rem',
        fontWeight: 600,
        background: s.bg,
        color: s.color,
        whiteSpace: 'nowrap',
        border: `1px solid ${s.dot}1a`,
      }}
    >
      {(dot || dotLarge || dotXL) && (
        <span
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            background: s.dot,
            flexShrink: 0,
            boxShadow: (dotLarge || dotXL) ? `0 0 0 3px ${s.dot}26` : 'none',
          }}
        />
      )}
      {children}
    </span>
  );
}
