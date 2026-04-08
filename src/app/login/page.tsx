'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/lib/auth';
import { Eye, EyeOff, Warehouse, ShoppingBag, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'wholesaler' | 'retailer'>('wholesaler');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    setError('');
    const { user, error: err } = await loginUser(email, password);
    setLoading(false);
    if (err || !user) { setError(err || 'Login failed.'); return; }
    if (user.role !== role) {
      setError(`This account is registered as a ${user.role}. Please select the correct role.`);
      return;
    }
    if (user.role === 'retailer') {
      router.push('/retailer/dashboard');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-primary)' }}>
      {/* Left Brand Panel */}
      <div
        style={{
          width: '42%',
          background: 'var(--gradient-primary)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '64px 56px',
          position: 'relative',
          overflow: 'hidden',
        }}
        className="login-brand-panel"
      >
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', top: '40%', right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 56 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)' }}>
              <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.25rem' }}>M</span>
            </div>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.03em' }}>MarketPilot</span>
          </div>

          <h1 style={{ color: '#fff', fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.04em', marginBottom: 20 }}>
            Your business,<br />one platform.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1rem', lineHeight: 1.7, maxWidth: 340, marginBottom: 48 }}>
            Connect wholesalers and retailers seamlessly. Manage orders, invoices, payments, and inventory — all in one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { icon: '📦', text: 'Real-time inventory tracking' },
              { icon: '📄', text: 'Automated GST invoicing' },
              { icon: '💳', text: 'Integrated payment management' },
            ].map((item) => (
              <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9375rem', fontWeight: 500 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '48px 40px' }}>
        <div style={{ width: '100%', maxWidth: 420 }} className="animate-fade-in-up">
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: 8 }}>
            Welcome back
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 32 }}>
            Sign in to your portal
          </p>

          {/* Role Toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>
            {(['wholesaler', 'retailer'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '12px 0', borderRadius: 'var(--radius-md)', border: role === r ? '2px solid var(--color-primary)' : '2px solid var(--border-default)',
                  background: role === r ? 'rgba(220,38,38,0.06)' : 'var(--bg-surface)',
                  color: role === r ? 'var(--color-primary)' : 'var(--text-secondary)',
                  fontWeight: role === r ? 700 : 500, fontSize: '0.875rem',
                  cursor: 'pointer', transition: 'all var(--duration-fast)',
                }}
              >
                {r === 'wholesaler' ? <Warehouse size={16} /> : <ShoppingBag size={16} />}
                {r === 'wholesaler' ? 'Wholesaler' : 'Retailer'}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'wholesaler' ? 'wholesaler@demo.com' : 'retailer@demo.com'}
                style={{
                  width: '100%', padding: '11px 14px', fontSize: '0.9375rem',
                  border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none',
                  transition: 'border-color var(--duration-fast)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{
                    width: '100%', padding: '11px 44px 11px 14px', fontSize: '0.9375rem',
                    border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none',
                    transition: 'border-color var(--duration-fast)',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
                />
                <button
                  type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--color-error-bg)', border: '1px solid rgba(220,38,38,0.2)', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 500 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="gradient-bg"
              style={{
                marginTop: 8, padding: '13px', fontSize: '0.9375rem', fontWeight: 700,
                borderRadius: 'var(--radius-md)', border: 'none', color: '#fff',
                cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.8 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
                transition: 'opacity var(--duration-fast)',
              }}
            >
              {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
              Create one
            </Link>
          </p>

          <div style={{ marginTop: 36, padding: '14px 18px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Demo Credentials
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { role: 'Wholesaler', email: 'wholesaler@demo.com' },
                { role: 'Retailer', email: 'retailer@demo.com' },
              ].map((d) => (
                <div key={d.role} style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-primary)' }}>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 2 }}>{d.role}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{d.email}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>demo123</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 768px) { .login-brand-panel { display: none !important; } }
      `}</style>
    </div>
  );
}
