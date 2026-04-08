'use client';

import { clsx } from 'clsx';

const baseInput: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  fontSize: '0.9375rem',
  border: '1.5px solid #eef2f6',
  borderRadius: '12px',
  background: '#f8fafc',
  color: 'var(--text-primary)',
  outline: 'none',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  boxSizing: 'border-box' as const,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8125rem',
  fontWeight: 700,
  color: '#475569',
  marginBottom: 8,
  letterSpacing: '0.0125em',
  textTransform: 'uppercase',
};

const wrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

/* ─── Input ─── */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, style, id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div style={wrapStyle}>
      {label && <label htmlFor={inputId} style={labelStyle}>{label}</label>}
      <input
        id={inputId}
        style={{ 
          ...baseInput, 
          ...(error ? { borderColor: 'var(--color-error)', background: '#fff' } : {}), 
          ...style 
        }}
        onFocus={e => { 
          if (!error) {
            e.currentTarget.style.borderColor = 'var(--color-primary)'; 
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(220, 38, 38, 0.1), 0 4px 6px -4px rgba(220, 38, 38, 0.05)';
          }
        }}
        onBlur={e => { 
          e.currentTarget.style.borderColor = error ? 'var(--color-error)' : '#eef2f6'; 
          e.currentTarget.style.background = error ? '#fff' : '#f8fafc';
          e.currentTarget.style.boxShadow = 'none';
        }}
        {...props}
      />
      {error && <p style={{ fontSize: '0.75rem', color: 'var(--color-error)', marginTop: 6, fontWeight: 600 }}>{error}</p>}
      {hint && !error && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 6, opacity: 0.8 }}>{hint}</p>}
    </div>
  );
}

/* ─── Select ─── */
interface SelectOption { value: string; label: string; }
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, style, id, ...props }: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div style={wrapStyle}>
      {label && <label htmlFor={selectId} style={labelStyle}>{label}</label>}
      <div style={{ position: 'relative' }}>
        <select
          id={selectId}
          style={{ 
            ...baseInput, 
            appearance: 'none', 
            cursor: 'pointer', 
            paddingRight: 40,
            ...(error ? { borderColor: 'var(--color-error)', background: '#fff' } : {}), 
            ...style 
          }}
          onFocus={e => { 
            if (!error) {
              e.currentTarget.style.borderColor = 'var(--color-primary)'; 
              e.currentTarget.style.background = '#fff';
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(220, 38, 38, 0.1), 0 4px 6px -4px rgba(220, 38, 38, 0.05)';
            }
          }}
          onBlur={e => { 
            e.currentTarget.style.borderColor = error ? 'var(--color-error)' : '#eef2f6'; 
            e.currentTarget.style.background = error ? '#fff' : '#f8fafc';
            e.currentTarget.style.boxShadow = 'none';
          }}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <svg style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>
      {error && <p style={{ fontSize: '0.75rem', color: 'var(--color-error)', marginTop: 6, fontWeight: 600 }}>{error}</p>}
    </div>
  );
}

/* ─── Textarea ─── */
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, style, id, ...props }: TextareaProps) {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div style={wrapStyle}>
      {label && <label htmlFor={textareaId} style={labelStyle}>{label}</label>}
      <textarea
        id={textareaId}
        style={{ 
          ...baseInput, 
          resize: 'vertical', 
          minHeight: 120, 
          ...(error ? { borderColor: 'var(--color-error)', background: '#fff' } : {}), 
          ...style 
        }}
        onFocus={e => { 
          if (!error) {
            e.currentTarget.style.borderColor = 'var(--color-primary)'; 
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(220, 38, 38, 0.1), 0 4px 6px -4px rgba(220, 38, 38, 0.05)';
          }
        }}
        onBlur={e => { 
          e.currentTarget.style.borderColor = error ? 'var(--color-error)' : '#eef2f6'; 
          e.currentTarget.style.background = error ? '#fff' : '#f8fafc';
          e.currentTarget.style.boxShadow = 'none';
        }}
        {...props}
      />
      {error && <p style={{ fontSize: '0.75rem', color: 'var(--color-error)', marginTop: 6, fontWeight: 600 }}>{error}</p>}
      {hint && !error && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 6, opacity: 0.8 }}>{hint}</p>}
    </div>
  );
}

/* ─── FormSection ─── */
interface FormSectionProps {
  title: string;
  children: React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
}

export function FormSection({ title, children, description, icon }: FormSectionProps) {
  return (
    <div style={{ 
      padding: 'var(--space-6) 0', 
      borderTop: '1px solid #f1f5f9', 
      marginTop: 'var(--space-2)',
    }}>
      <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        {icon && (
          <div style={{ 
            width: 44, 
            height: 44, 
            borderRadius: '14px', 
            background: '#fff', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--color-primary)',
            border: '1.5px solid #eef2f6',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            flexShrink: 0
          }}>
            {icon}
          </div>
        )}
        <div style={{ paddingTop: 2 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.01em' }}>{title}</h3>
          {description && <p style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: 4, fontWeight: 500 }}>{description}</p>}
        </div>
      </div>
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 'var(--space-6)', 
      }}>
        {children}
      </div>
    </div>
  );
}

/* ─── FormGrid ─── */
export function FormGrid({ children, cols = 2 }: { children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: `repeat(${cols}, 1fr)`, 
      gap: 'var(--space-5)' 
    }}>
      {children}
    </div>
  );
}
