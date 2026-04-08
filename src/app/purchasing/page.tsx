'use client';

import {
  Truck, CheckCircle2, Clock, Package, Plus,
  MoreHorizontal, Eye, Edit2, Trash2, PackageCheck,
  ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp, ChevronDown, Search,
  AlertCircle,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';
import { supabase, type PurchaseOrderRow } from '@/lib/supabase';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PAGE_SIZE = 10;
const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
type SortKey = keyof PurchaseOrderRow;
type SortDir = 'asc' | 'desc';
const statusConfig: Record<string, { variant: 'success' | 'warning' | 'info' | 'error'; label: string }> = {
  received: { variant: 'success', label: 'Received' },
  'partially-received': { variant: 'warning', label: 'Partial' },
  ordered: { variant: 'info', label: 'Ordered' },
  cancelled: { variant: 'error', label: 'Cancelled' },
};
type FormState = { supplier: string; date: string; total_items: string; total_amount: string; status: string; };
const emptyForm: FormState = { supplier: '', date: new Date().toISOString().split('T')[0], total_items: '', total_amount: '', status: 'ordered' };

export default function PurchasingPage() {
  const [data, setData] = useState<PurchaseOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<PurchaseOrderRow | null>(null);
  const [viewTarget, setViewTarget] = useState<PurchaseOrderRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PurchaseOrderRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState('');

  const refresh = async () => {
    const { data: rows } = await supabase.from('purchase_orders').select('*').order('date', { ascending: false });
    if (rows) setData(rows); setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    let d = [...data];
    if (search) { const q = search.toLowerCase(); d = d.filter(p => p.id.toLowerCase().includes(q) || p.supplier.toLowerCase().includes(q)); }
    d.sort((a, b) => { const av = a[sortKey]; const bv = b[sortKey]; const cmp = typeof av === 'number' ? (av - (bv as number)) : String(av).localeCompare(String(bv)); return sortDir === 'asc' ? cmp : -cmp; });
    return d;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const handleSort = (k: SortKey) => { if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(k); setSortDir('asc'); } setPage(1); };
  const SI = ({ col }: { col: SortKey }) => { if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />; return sortDir === 'asc' ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} /> : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />; };

  const handleSave = async () => {
    if (!form.supplier || !form.total_items || !form.total_amount) { setFormError('All fields are required.'); return; }
    setSaving(true);
    if (editTarget) {
      await supabase.from('purchase_orders').update({ supplier: form.supplier, date: form.date, total_items: parseInt(form.total_items), total_amount: parseFloat(form.total_amount), status: form.status }).eq('id', editTarget.id);
      setEditTarget(null);
    } else {
      const id = 'PO-' + Math.floor(100 + Math.random() * 900);
      await supabase.from('purchase_orders').insert({ id, supplier: form.supplier, date: form.date, total_items: parseInt(form.total_items), total_amount: parseFloat(form.total_amount), status: form.status });
      setShowCreate(false);
    }
    setSaving(false); await refresh();
  };

  const markReceived = async (po: PurchaseOrderRow) => {
    await supabase.from('purchase_orders').update({ status: 'received' }).eq('id', po.id);
    setActionMenu(null); await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from('purchase_orders').delete().eq('id', deleteTarget.id);
    setDeleteTarget(null); await refresh();
  };

  const formContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <FormSection 
        title="Supplier Overview" 
        description="Information about the vendor being purchased from"
        icon={<Truck size={20} />}
      >
        <Input 
          label="Supplier Name" 
          value={form.supplier} 
          onChange={e => setForm(p => ({ ...p, supplier: e.target.value }))} 
          placeholder="e.g. PepsiCo India" 
        />
        <FormGrid>
          <Input 
            label="Order Date" 
            type="date" 
            value={form.date} 
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))} 
          />
          <Select 
            label="Status" 
            value={form.status} 
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))} 
            options={[{ value: 'ordered', label: 'Ordered' }, { value: 'received', label: 'Received' }, { value: 'partially-received', label: 'Partially Received' }, { value: 'cancelled', label: 'Cancelled' }]} 
          />
        </FormGrid>
      </FormSection>

      <FormSection 
        title="Payload & Logistics" 
        description="Quantities and financial summary for the PO"
        icon={<Package size={20} />}
      >
        <FormGrid>
          <Input 
            label="Total Items" 
            type="number" 
            min="1" 
            value={form.total_items} 
            onChange={e => setForm(p => ({ ...p, total_items: e.target.value }))} 
            placeholder="e.g. 120" 
          />
          <Input 
            label="Total Amount (₹)" 
            type="number" 
            min="0" 
            value={form.total_amount} 
            onChange={e => setForm(p => ({ ...p, total_amount: e.target.value }))} 
            placeholder="e.g. 85000" 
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
          onClick={() => { setShowCreate(false); setEditTarget(null); }} 
          style={{ padding: '12px 24px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: '14px', border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#475569' }}
        >
          Cancel
        </button>
        <button 
          onClick={handleSave} 
          disabled={saving} 
          className="gradient-bg" 
          style={{ padding: '12px 32px', fontSize: '0.9375rem', fontWeight: 800, borderRadius: '14px', border: 'none', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.25)' }}
        >
          {saving ? 'Saving…' : editTarget ? 'Update PO' : 'Create PO'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Purchase Order" size="md">{formContent}</Modal>
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Purchase Order" size="md">{formContent}</Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewTarget} onClose={() => setViewTarget(null)} title="Purchase Order Details" size="sm">
        {viewTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[['PO Number', viewTarget.id], ['Supplier', viewTarget.supplier], ['Order Date', new Date(viewTarget.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })], ['Total Items', viewTarget.total_items], ['Total Amount', fmt(Number(viewTarget.total_amount))]].map(([k, v]) => (
              <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Status</span>
              <Badge variant={statusConfig[viewTarget.status]?.variant} dot>{statusConfig[viewTarget.status]?.label}</Badge>
            </div>
            {viewTarget.status !== 'received' && viewTarget.status !== 'cancelled' && (
              <button onClick={() => { markReceived(viewTarget); setViewTarget(null); }} className="gradient-bg"
                style={{ marginTop: 'var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', width: '100%' }}>
                <PackageCheck size={15} /> Mark as Received
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Cancel Purchase Order" size="sm">
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>Delete purchase order <strong>{deleteTarget?.id}</strong> from <strong>{deleteTarget?.supplier}</strong>? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteTarget(null)} style={{ padding: '8px 16px', fontSize: '0.8125rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleDelete} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--color-error)', color: '#fff', cursor: 'pointer' }}>Delete</button>
        </div>
      </Modal>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Purchasing</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Manage supplier purchase orders and procurement</p>
        </div>
        <button onClick={() => router.push('/purchasing/new')} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
          <Plus size={16} /> New Purchase Order
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total POs" value={loading ? '…' : data.length} icon={<Truck size={20} style={{ color: 'var(--color-info)' }} />} />
        <StatCard title="Received" value={loading ? '…' : data.filter(p => p.status === 'received').length} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} />
        <StatCard title="Pending" value={loading ? '…' : data.filter(p => p.status === 'ordered' || p.status === 'partially-received').length} icon={<Clock size={20} style={{ color: 'var(--color-warning)' }} />} />
        <StatCard title="Total Spend" value={loading ? '…' : fmt(data.reduce((a, p) => a + Number(p.total_amount), 0))} icon={<Package size={20} style={{ color: '#fff' }} />} gradient />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by PO number or supplier..."
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {([['id','PO Number'],['supplier','Supplier'],['date','Order Date'],['total_items','Items'],['total_amount','Amount']] as [SortKey,string][]).map(([key,label]) => (
                  <th key={key} onClick={() => handleSort(key)} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{label} <SI col={key} /></span>
                  </th>
                ))}
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: 100 }}>Status</th>
                <th style={{ width: 48 }} />
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              : paginated.length === 0 ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No purchase orders found.</td></tr>
              : paginated.map(po => (
                <tr key={po.id} 
                  onClick={() => router.push(`/purchasing/${po.id}`)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{po.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{po.supplier}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(po.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{po.total_items}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{fmt(Number(po.total_amount))}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[po.status]?.variant} dot>{statusConfig[po.status]?.label}</Badge></td>
                  <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                    <button onClick={() => setActionMenu(actionMenu === po.id ? null : po.id)} style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}><MoreHorizontal size={16} /></button>
                    {actionMenu === po.id && (
                      <><div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                        <div className="animate-slide-down" style={{ position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4, width: 180, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden', padding: 4 }}>
                          {[
                            { icon: <Eye size={14} />, label: 'View Details', action: () => { setViewTarget(po); setActionMenu(null); } },
                            { icon: <Edit2 size={14} />, label: 'Edit PO', action: () => { setEditTarget(po); setForm({ supplier: po.supplier, date: po.date, total_items: String(po.total_items), total_amount: String(po.total_amount), status: po.status }); setFormError(''); setActionMenu(null); } },
                            ...(po.status !== 'received' && po.status !== 'cancelled' ? [{ icon: <PackageCheck size={14} />, label: 'Mark Received', action: () => markReceived(po) }] : []),
                            { icon: <Trash2 size={14} />, label: 'Delete', action: () => { setDeleteTarget(po); setActionMenu(null); }, danger: true },
                          ].map(a => (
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
