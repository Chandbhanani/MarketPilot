'use client';

import {
  CreditCard, CheckCircle2, Clock, XCircle, Plus,
  MoreHorizontal, Eye, Trash2,
  ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp, ChevronDown, Search,
  AlertCircle,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';
import { supabase, type PaymentRow } from '@/lib/supabase';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PAGE_SIZE = 10;
const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
type SortKey = keyof PaymentRow;
type SortDir = 'asc' | 'desc';
const methodColors: Record<string, string> = { UPI: '#10b981', 'Bank Transfer': '#2563eb', Cash: '#f59e0b', Cheque: '#7c3aed' };
const statusConfig: Record<string, { variant: 'success' | 'warning' | 'error'; label: string }> = {
  completed: { variant: 'success', label: 'Completed' }, pending: { variant: 'warning', label: 'Pending' }, failed: { variant: 'error', label: 'Failed' },
};
type FormState = { invoice_id: string; retailer: string; date: string; amount: string; method: string; status: string; };
const emptyForm: FormState = { invoice_id: '', retailer: '', date: new Date().toISOString().split('T')[0], amount: '', method: 'UPI', status: 'completed' };

export default function PaymentsPage() {
  const [data, setData] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [viewPayment, setViewPayment] = useState<PaymentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PaymentRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState('');

  const refresh = async () => {
    const { data: rows } = await supabase.from('payments').select('*').order('date', { ascending: false });
    if (rows) setData(rows); setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    let d = [...data];
    if (search) { const q = search.toLowerCase(); d = d.filter(p => p.id.toLowerCase().includes(q) || p.retailer.toLowerCase().includes(q)); }
    d.sort((a, b) => { const av = a[sortKey]; const bv = b[sortKey]; const cmp = typeof av === 'number' ? (av - (bv as number)) : String(av).localeCompare(String(bv)); return sortDir === 'asc' ? cmp : -cmp; });
    return d;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const handleSort = (k: SortKey) => { if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(k); setSortDir('asc'); } setPage(1); };
  const SI = ({ col }: { col: SortKey }) => { if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />; return sortDir === 'asc' ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} /> : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />; };

  const handleRecord = async () => {
    if (!form.retailer || !form.amount) { setFormError('Retailer and amount are required.'); return; }
    setSaving(true);
    const id = 'PAY-' + Math.floor(100 + Math.random() * 900);
    await supabase.from('payments').insert({ id, invoice_id: form.invoice_id || null, retailer: form.retailer, date: form.date, amount: parseFloat(form.amount), method: form.method, status: form.status });
    setSaving(false); setShowCreate(false); await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from('payments').delete().eq('id', deleteTarget.id);
    setDeleteTarget(null); await refresh();
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Record Payment Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Record New Payment" size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <FormSection 
            title="Transaction Entities" 
            description="Identify the retailer and related invoice"
            icon={<CreditCard size={20} />}
          >
            <FormGrid>
              <Input 
                label="Invoice ID (optional)" 
                value={form.invoice_id} 
                onChange={e => setForm(p => ({ ...p, invoice_id: e.target.value }))} 
                placeholder="e.g. INV-1001" 
              />
              <Input 
                label="Retailer Name" 
                value={form.retailer} 
                onChange={e => setForm(p => ({ ...p, retailer: e.target.value }))} 
                placeholder="e.g. Modern Retailers" 
              />
            </FormGrid>
          </FormSection>

          <FormSection 
            title="Payment Info" 
            description="Details about the amount and transfer method"
            icon={<Clock size={20} />}
          >
            <FormGrid>
              <Input 
                label="Payment Date" 
                type="date" 
                value={form.date} 
                onChange={e => setForm(p => ({ ...p, date: e.target.value }))} 
              />
              <Input 
                label="Amount (₹)" 
                type="number" 
                min="0" 
                value={form.amount} 
                onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} 
                placeholder="e.g. 45000" 
              />
            </FormGrid>
            <FormGrid>
              <Select 
                label="Method" 
                value={form.method} 
                onChange={e => setForm(p => ({ ...p, method: e.target.value }))} 
                options={['UPI', 'Bank Transfer', 'Cash', 'Cheque'].map(m => ({ value: m, label: m }))} 
              />
              <Select 
                label="Status" 
                value={form.status} 
                onChange={e => setForm(p => ({ ...p, status: e.target.value }))} 
                options={[{ value: 'completed', label: 'Completed' }, { value: 'pending', label: 'Pending' }, { value: 'failed', label: 'Failed' }]} 
              />
            </FormGrid>
          </FormSection>

          {formError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: '12px', background: '#fef2f2', border: '1.5px solid #fee2e2', color: '#dc2626', fontSize: '0.875rem', fontWeight: 600 }}>
              <AlertCircle size={16} /> {formError}
            </div>
          )}
          
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', paddingTop: 'var(--space-8)', marginTop: 'var(--space-2)' }}>
            <button 
              onClick={() => setShowCreate(false)} 
              style={{ padding: '12px 24px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: '14px', border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#475569', transition: 'all 0.2s' }}
            >
              Cancel
            </button>
            <button 
              onClick={handleRecord} 
              disabled={saving} 
              className="gradient-bg" 
              style={{ padding: '12px 32px', fontSize: '0.9375rem', fontWeight: 800, borderRadius: '14px', border: 'none', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, transition: 'all 0.2s', boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.25)' }}
            >
              {saving ? 'Processing…' : 'Record Payment'}
            </button>
          </div>
        </div>
      </Modal>

      {/* View Receipt Modal */}
      <Modal isOpen={!!viewPayment} onClose={() => setViewPayment(null)} title="Payment Receipt" size="sm">
        {viewPayment && (
          <div>
            {[['Payment ID', viewPayment.id], ['Invoice ID', viewPayment.invoice_id || '—'], ['Retailer', viewPayment.retailer], ['Date', new Date(viewPayment.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })], ['Amount', fmt(Number(viewPayment.amount))], ['Method', viewPayment.method]].map(([k, v]) => (
              <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Status</span>
              <Badge variant={statusConfig[viewPayment.status]?.variant} dot>{statusConfig[viewPayment.status]?.label}</Badge>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Payment" size="sm">
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>Delete payment record <strong>{deleteTarget?.id}</strong>? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteTarget(null)} style={{ padding: '8px 16px', fontSize: '0.8125rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleDelete} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--color-error)', color: '#fff', cursor: 'pointer' }}>Delete</button>
        </div>
      </Modal>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Payments</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Track all incoming payments from retailers</p>
        </div>
        <button onClick={() => router.push('/payments/new')} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
          <Plus size={16} /> Record Payment
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total Received" value={loading ? '…' : fmt(data.filter(p => p.status === 'completed').reduce((a, p) => a + Number(p.amount), 0))} icon={<CreditCard size={20} style={{ color: '#fff' }} />} gradient />
        <StatCard title="Completed" value={loading ? '…' : data.filter(p => p.status === 'completed').length} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} />
        <StatCard title="Pending" value={loading ? '…' : data.filter(p => p.status === 'pending').length} icon={<Clock size={20} style={{ color: 'var(--color-warning)' }} />} />
        <StatCard title="Failed" value={loading ? '…' : data.filter(p => p.status === 'failed').length} icon={<XCircle size={20} style={{ color: 'var(--color-error)' }} />} />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by payment ID or retailer..."
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {([['id','Payment ID'],['invoice_id','Invoice'],['retailer','Retailer'],['date','Date'],['amount','Amount']] as [SortKey,string][]).map(([key,label]) => (
                  <th key={key} onClick={() => handleSort(key)} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{label} <SI col={key} /></span>
                  </th>
                ))}
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Method</th>
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: 110 }}>Status</th>
                <th style={{ width: 48 }} />
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              : paginated.length === 0 ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No payments found.</td></tr>
              : paginated.map(pay => (
                <tr key={pay.id} 
                  onClick={() => router.push(`/payments/${pay.id}`)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{pay.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.75rem' }}>{pay.invoice_id || '—'}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{pay.retailer}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(pay.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{fmt(Number(pay.amount))}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <span style={{ padding: '2px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, background: methodColors[pay.method] + '18', color: methodColors[pay.method], border: `1px solid ${methodColors[pay.method]}30` }}>{pay.method}</span>
                  </td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[pay.status]?.variant} dot>{statusConfig[pay.status]?.label}</Badge></td>
                  <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                    <button onClick={() => setActionMenu(actionMenu === pay.id ? null : pay.id)} style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}><MoreHorizontal size={16} /></button>
                    {actionMenu === pay.id && (
                      <><div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                        <div className="animate-slide-down" style={{ position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4, width: 160, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden', padding: 4 }}>
                          {[{ icon: <Eye size={14} />, label: 'View Receipt', action: () => { setViewPayment(pay); setActionMenu(null); } }, { icon: <Trash2 size={14} />, label: 'Delete', action: () => { setDeleteTarget(pay); setActionMenu(null); }, danger: true }].map(a => (
                            <button key={a.label} onClick={a.action} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', fontSize: '0.8125rem', color: (a as {danger?: boolean}).danger ? 'var(--color-error)' : 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 4 }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-primary)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>{a.icon} {a.label}</button>
                          ))}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          <span>Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page===1?'not-allowed':'pointer', opacity: page===1?0.4:1 }}><ChevronLeft size={15} /></button>
            {Array.from({ length: totalPages }, (_, i) => i+1).map(p => (<button key={p} onClick={() => setPage(p)} className={p===page?'gradient-bg':''} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer', color: p===page?'#fff':'var(--text-secondary)', background: p===page?undefined:'transparent' }}>{p}</button>))}
            <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page===totalPages?'not-allowed':'pointer', opacity: page===totalPages?0.4:1 }}><ChevronRight size={15} /></button>
          </div>
        </div>)}
      </div>
    </div>
  );
}
