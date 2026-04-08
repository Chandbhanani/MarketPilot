'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signupUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, Warehouse, ShoppingBag, Loader2, Building2, Mail, Phone, MapPin, Hash, Search } from 'lucide-react';

type Step = 1 | 2;

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [role, setRole] = useState<'wholesaler' | 'retailer'>('wholesaler');
  const [wholesalers, setWholesalers] = useState<{ id: string; company_name: string; city?: string }[]>([]);
  const [wsSearch, setWsSearch] = useState('');
  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    company_name: '', gstin: '', phone: '',
    address: '', city: '', state: '', pincode: '',
    wholesaler_id: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch all wholesalers for dropdown
    supabase.from('users').select('id, company_name, city').eq('role', 'wholesaler').order('company_name')
      .then(({ data }) => setWholesalers(data || []));
  }, []);

  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const filteredWholesalers = wholesalers.filter(w =>
    !wsSearch || w.company_name.toLowerCase().includes(wsSearch.toLowerCase()) || w.city?.toLowerCase().includes(wsSearch.toLowerCase())
  );

  const nextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (!form.company_name) { setError('Company name is required.'); return; }
    if (role === 'retailer' && !form.wholesaler_id) { setError('Please select your wholesaler to continue.'); return; }
    setStep(2);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { user, error: err } = await signupUser({ ...form, role });
    setLoading(false);
    if (err || !user) { setError(err || 'Signup failed.'); return; }
    if (user.role === 'retailer') router.push('/retailer/dashboard');
    else router.push('/dashboard');
  };

  const fieldStyle = {
    width: '100%', padding: '11px 14px', fontSize: '0.9375rem',
    border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)',
    background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none',
    transition: 'border-color var(--duration-fast)',
  };
  const labelStyle = { display: 'block' as const, fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 };
  const fo = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--border-focus)');
  const fb = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--border-default)');

  const selectedWholesaler = wholesalers.find(w => w.id === form.wholesaler_id);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-primary)' }}>
      {/* Brand Panel */}
      <div style={{ width: '38%', background: 'var(--gradient-primary)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '64px 48px', position: 'relative', overflow: 'hidden' }} className="login-brand-panel">
        <div style={{ position: 'absolute', top: -80, right: -80, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.25rem' }}>M</span>
            </div>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>MarketPilot</span>
          </div>
          <h1 style={{ color: '#fff', fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.04em', marginBottom: 16 }}>Join the network.</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9375rem', lineHeight: 1.7, maxWidth: 300, marginBottom: 40 }}>
            Register your business and connect with your trade partners on MarketPilot.
          </p>
          {/* Step indicator */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['Account Credentials', 'Business Details'].map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i + 1 ? 'rgba(255,255,255,0.9)' : step === i + 1 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: step === i + 1 ? '2px solid rgba(255,255,255,0.8)' : 'none' }}>
                  <span style={{ color: step > i + 1 ? '#dc2626' : '#fff', fontSize: '0.75rem', fontWeight: 700 }}>{step > i + 1 ? '✓' : i + 1}</span>
                </div>
                <span style={{ color: step >= i + 1 ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '0.875rem', fontWeight: step === i + 1 ? 600 : 400 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '48px 40px', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 480 }} className="animate-fade-in-up">
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: 4 }}>
            {step === 1 ? 'Create your account' : 'Business details'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 28 }}>
            Step {step} of 2 — {step === 1 ? 'Choose your role and credentials' : 'Tell us about your business'}
          </p>

          {step === 1 && (
            <>
              {/* Role Toggle */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
                {(['wholesaler', 'retailer'] as const).map((r) => (
                  <button key={r} onClick={() => { setRole(r); setForm(p => ({ ...p, wholesaler_id: '' })); setError(''); }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 0', borderRadius: 'var(--radius-md)', border: role === r ? '2px solid var(--color-primary)' : '2px solid var(--border-default)', background: role === r ? 'rgba(220,38,38,0.06)' : 'var(--bg-surface)', color: role === r ? 'var(--color-primary)' : 'var(--text-secondary)', fontWeight: role === r ? 700 : 500, fontSize: '0.875rem', cursor: 'pointer', transition: 'all var(--duration-fast)' }}>
                    {r === 'wholesaler' ? <Warehouse size={16} /> : <ShoppingBag size={16} />}
                    {r === 'wholesaler' ? 'Wholesaler' : 'Retailer'}
                  </button>
                ))}
              </div>

              <form onSubmit={nextStep} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={labelStyle}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={13} />Company Name *</span></label>
                  <input value={form.company_name} onChange={upd('company_name')} placeholder="e.g. Sharma Distributors" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
                <div>
                  <label style={labelStyle}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={13} />Email Address *</span></label>
                  <input type="email" value={form.email} onChange={upd('email')} placeholder="admin@company.com" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
                <div>
                  <label style={labelStyle}>Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPw ? 'text' : 'password'} value={form.password} onChange={upd('password')} placeholder="Min. 6 characters" style={{ ...fieldStyle, paddingRight: 44 }} onFocus={fo} onBlur={fb} />
                    <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}>
                      {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Confirm Password *</label>
                  <input type="password" value={form.confirmPassword} onChange={upd('confirmPassword')} placeholder="Re-enter password" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>

                {/* Wholesaler selector — only for retailers */}
                {role === 'retailer' && (
                  <div>
                    <label style={labelStyle}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Warehouse size={13} />Your Wholesaler *
                        <span style={{ fontSize: '0.6875rem', fontWeight: 400, color: 'var(--text-tertiary)', marginLeft: 4 }}>Select the wholesaler you buy from</span>
                      </span>
                    </label>
                    {/* Search input */}
                    <div style={{ position: 'relative', marginBottom: 8 }}>
                      <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
                      <input value={wsSearch} onChange={e => setWsSearch(e.target.value)} placeholder="Search wholesalers by name or city…"
                        style={{ ...fieldStyle, paddingLeft: 32, fontSize: '0.8125rem' }} onFocus={fo} onBlur={fb} />
                    </div>
                    {/* Wholesaler list */}
                    <div style={{ maxHeight: 200, overflowY: 'auto', border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)' }}>
                      {filteredWholesalers.length === 0 ? (
                        <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>No wholesalers found</div>
                      ) : filteredWholesalers.map(ws => (
                        <div key={ws.id} onClick={() => setForm(p => ({ ...p, wholesaler_id: ws.id }))}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-default)', background: form.wholesaler_id === ws.id ? 'rgba(220,38,38,0.06)' : 'transparent', transition: 'background var(--duration-fast)' }}
                          onMouseEnter={e => { if (form.wholesaler_id !== ws.id) e.currentTarget.style.background = 'var(--bg-surface-hover)'; }}
                          onMouseLeave={e => { if (form.wholesaler_id !== ws.id) e.currentTarget.style.background = 'transparent'; }}>
                          <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: form.wholesaler_id === ws.id ? 700 : 500, color: form.wholesaler_id === ws.id ? 'var(--color-primary)' : 'var(--text-primary)' }}>{ws.company_name}</div>
                            {ws.city && <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{ws.city}</div>}
                          </div>
                          {form.wholesaler_id === ws.id && <span style={{ fontSize: '0.875rem', color: 'var(--color-primary)' }}>✓</span>}
                        </div>
                      ))}
                    </div>
                    {form.wholesaler_id && (
                      <div style={{ marginTop: 6, fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                        ✓ Selected: {selectedWholesaler?.company_name}
                      </div>
                    )}
                  </div>
                )}

                {error && <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--color-error-bg)', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 500 }}>{error}</div>}
                <button type="submit" className="gradient-bg" style={{ marginTop: 8, padding: '13px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)' }}>
                  Continue →
                </button>
              </form>
            </>
          )}

          {step === 2 && (
            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Show linked wholesaler for retailers */}
              {role === 'retailer' && selectedWholesaler && (
                <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(220,38,38,0.04)', border: '1px solid rgba(220,38,38,0.15)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Warehouse size={16} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Linked Wholesaler</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedWholesaler.company_name}</div>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={labelStyle}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Hash size={13} />GSTIN</span></label>
                  <input value={form.gstin} onChange={upd('gstin')} placeholder="27AABCS1234N1Z5" style={{ ...fieldStyle, fontFamily: 'monospace', letterSpacing: '0.02em' }} onFocus={fo} onBlur={fb} />
                </div>
                <div>
                  <label style={labelStyle}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={13} />Phone</span></label>
                  <input value={form.phone} onChange={upd('phone')} placeholder="9876543210" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
              </div>
              <div>
                <label style={labelStyle}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={13} />Address</span></label>
                <input value={form.address} onChange={upd('address')} placeholder="Shop/Building, Street" style={fieldStyle} onFocus={fo} onBlur={fb} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>City</label>
                  <input value={form.city} onChange={upd('city')} placeholder="Mumbai" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
                <div>
                  <label style={labelStyle}>State</label>
                  <input value={form.state} onChange={upd('state')} placeholder="Maharashtra" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
                <div>
                  <label style={labelStyle}>Pincode</label>
                  <input value={form.pincode} onChange={upd('pincode')} placeholder="400001" style={fieldStyle} onFocus={fo} onBlur={fb} />
                </div>
              </div>
              {error && <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--color-error-bg)', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 500 }}>{error}</div>}
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => { setStep(1); setError(''); }}
                  style={{ flex: 1, padding: '13px', fontSize: '0.9375rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-surface)', color: 'var(--text-secondary)', cursor: 'pointer' }}>← Back</button>
                <button type="submit" disabled={loading} className="gradient-bg"
                  style={{ flex: 2, padding: '13px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.8 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)' }}>
                  {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />Creating…</> : 'Create Account'}
                </button>
              </div>
            </form>
          )}

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @media (max-width: 768px) { .login-brand-panel { display: none !important; } }`}</style>
    </div>
  );
}
