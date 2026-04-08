'use client';

import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface FormLayoutProps {
  title: string;
  subtitle?: string;
  onSave: () => void;
  saving?: boolean;
  saveLabel?: string;
  children: React.ReactNode;
}

export default function FormLayout({
  title,
  subtitle,
  onSave,
  saving = false,
  saveLabel = 'Save Record',
  children
}: FormLayoutProps) {
  const router = useRouter();

  return (
    <div className="animate-fade-in-up" style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ 
        padding: 'var(--space-6) 0', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: 'var(--space-6)',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <button 
            onClick={() => router.back()}
            style={{ 
              width: 44, 
              height: 44, 
              borderRadius: '12px', 
              background: '#fff', 
              border: '1.5px solid #eef2f6', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#64748b',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#eef2f6'; e.currentTarget.style.color = '#64748b'; }}
          >
            <ArrowLeft size={20} />
          </button>
          
          <div style={{ marginLeft: 'var(--space-2)' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#1e293b', letterSpacing: '-0.02em' }}>{title}</h1>
            {subtitle && <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: 4, fontWeight: 500 }}>{subtitle}</p>}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ 
        maxWidth: '800px', 
        width: '100%', 
        margin: '0 auto',
        padding: 'var(--space-8)',
        background: '#fff',
        borderRadius: '24px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
        border: '1px solid #f1f5f9',
        marginBottom: '100px'
      }}>
        {children}
      </div>

      {/* Sticky Bottom Bar */}
      <div style={{ 
        position: 'fixed',
        bottom: 0,
        left: '260px', // Sidebar width
        right: 0,
        padding: 'var(--space-6) var(--space-8)',
        background: 'transparent',
        display: 'flex',
        justifyContent: 'center',
        zIndex: 10,
        pointerEvents: 'none'
      }}>
        <div style={{ maxWidth: '800px', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', pointerEvents: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <button 
              onClick={onSave}
              disabled={saving}
              className="gradient-bg"
              style={{ 
                padding: '14px 44px', 
                fontSize: '1rem', 
                fontWeight: 800, 
                borderRadius: '16px', 
                border: 'none', 
                color: '#fff', 
                cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 25px -5px rgba(220, 38, 38, 0.4)',
                transform: 'translateY(-20px)'
              }}
            >
              {saving ? 'Saving…' : saveLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
