'use client';

import {
  Tag, CheckCircle2, Calendar, Clock, Plus,
  MoreHorizontal, Eye, Edit2, Trash2,
  ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp, ChevronDown, Search,
  AlertCircle,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Input, Select, Textarea, FormSection, FormGrid } from '@/components/ui/FormField';
import { supabase, type SchemeRow } from '@/lib/supabase';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PAGE_SIZE = 10;
type SortKey = keyof SchemeRow;
type SortDir = 'asc' | 'desc';
const typeColors: Record<string, { bg: string; text: string; label: string }> = {
  discount: { bg: 'var(--color-error-bg)', text: 'var(--color-error-text)', label: 'Discount' },
  'buy-get': { bg: 'var(--color-info-bg)', text: 'var(--color-info-text)', label: 'Buy-Get' },
  cashback: { bg: '#f5f3ff', text: '#5b21b6', label: 'Cashback' },
};
const statusConfig: Record<string, { variant: 'success' | 'warning' | 'neutral'; label: string }> = {
  active: { variant: 'success', label: 'Active' }, scheduled: { variant: 'warning', label: 'Scheduled' }, expired: { variant: 'neutral', label: 'Expired' },
};
type FormState = { name: string; type: string; description: string; validity: string; status: string; };
const emptyForm: FormState = { name: '', type: 'discount', description: '', validity: '', status: 'active' };

export default function SchemesPage() {
  const [data, setData] = useState<SchemeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<SchemeRow | null>(null);
  const [viewTarget, setViewTarget] = useState<SchemeRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SchemeRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState('');

  const refresh = async () => {
    const { data: rows } = await supabase.from('schemes').select('*').order('name', { ascending: true });
    if (rows) setData(rows); setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    let d = [...data];
    if (search) { const q = search.toLowerCase(); d = d.filter(s => s.name.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)); }
    d.sort((a, b) => { const av = a[sortKey]; const bv = b[sortKey]; const cmp = String(av).localeCompare(String(bv)); return sortDir === 'asc' ? cmp : -cmp; });
    return d;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const handleSort = (k: SortKey) => { if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(k); setSortDir('asc'); } setPage(1); };
  const SI = ({ col }: { col: SortKey }) => { if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />; return sortDir === 'asc' ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} /> : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />; };

  const handleSave = async () => {
    if (!form.name || !form.validity) { setFormError('Name and validity date are required.'); return; }
    setSaving(true);
    if (editTarget) {
      await supabase.from('schemes').update({ name: form.name, type: form.type, description: form.description, validity: form.validity, status: form.status }).eq('id', editTarget.id);
      setEditTarget(null);
    } else {
      const id = 'SCH-' + Math.floor(100 + Math.random() * 900);
      await supabase.from('schemes').insert({ id, name: form.name, type: form.type, description: form.description, validity: form.validity, status: form.status });
      setShowCreate(false);
    }
    setSaving(false); await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from('schemes').delete().eq('id', deleteTarget.id);
    setDeleteTarget(null); await refresh();
  };

  const formContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <FormSection 
        title="Scheme Definition" 
        description="Core details for the marketing campaign"
        icon={<Tag size={20} />}
      >
        <Input 
          label="Scheme Name" 
          value={form.name} 
          onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
          placeholder="e.g. Summer Splurge 2026" 
        />
        <FormGrid>
          <Select 
            label="Type" 
            value={form.type} 
            onChange={e => setForm(p => ({ ...p, type: e.target.value }))} 
            options={[{ value: 'discount', label: 'Discount' }, { value: 'buy-get', label: 'Buy-Get' }, { value: 'cashback', label: 'Cashback' }]} 
          />
          <Select 
            label="Status" 
            value={form.status} 
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))} 
            options={[{ value: 'active', label: 'Active' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'expired', label: 'Expired' }]} 
          />
        </FormGrid>
      </FormSection>

      <FormSection 
        title="Terms & Validity" 
        description="Usage constraints and expiration date"
        icon={<Calendar size={20} />}
      >
        <Textarea 
          label="Description / Rules" 
          value={form.description} 
          onChange={e => setForm(p => ({ ...p, description: e.target.value }))} 
          placeholder="Describe the scheme terms and conditions..." 
        />
        <Input 
          label="Valid Until" 
          type="date" 
          value={form.validity} 
          onChange={e => setForm(p => ({ ...p, validity: e.target.value }))} 
        />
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
          {saving ? 'Saving…' : editTarget ? 'Update Scheme' : 'Create Scheme'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Scheme" size="md">{formContent}</Modal>
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Scheme" size="md">{formContent}</Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewTarget} onClose={() => setViewTarget(null)} title="Scheme Details" size="sm">
        {viewTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[['Scheme ID', viewTarget.id], ['Name', viewTarget.name], ['Type', typeColors[viewTarget.type]?.label || viewTarget.type], ['Description', viewTarget.description || '—'], ['Valid Until', new Date(viewTarget.validity).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })]].map(([k, v]) => (
              <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-default)', gap: 'var(--space-4)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', flexShrink: 0 }}>{k}</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 500, textAlign: 'right' }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Status</span>
              <Badge variant={statusConfig[viewTarget.status]?.variant} dot>{statusConfig[viewTarget.status]?.label}</Badge>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Scheme" size="sm">
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>Delete scheme <strong>"{deleteTarget?.name}"</strong>? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteTarget(null)} style={{ padding: '8px 16px', fontSize: '0.8125rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleDelete} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--color-error)', color: '#fff', cursor: 'pointer' }}>Delete</button>
        </div>
      </Modal>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Schemes</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Manage promotions, discounts, and marketing campaigns</p>
        </div>
        <button onClick={() => router.push('/schemes/new')} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
          <Plus size={16} /> Create Scheme
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total Schemes" value={loading ? '…' : data.length} icon={<Tag size={20} style={{ color: 'var(--color-info)' }} />} />
        <StatCard title="Active" value={loading ? '…' : data.filter(s => s.status === 'active').length} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} trend={{ value: 2, label: 'running now' }} />
        <StatCard title="Scheduled" value={loading ? '…' : data.filter(s => s.status === 'scheduled').length} icon={<Calendar size={20} style={{ color: '#7c3aed' }} />} />
        <StatCard title="Expired" value={loading ? '…' : data.filter(s => s.status === 'expired').length} icon={<Clock size={20} style={{ color: 'var(--text-tertiary)' }} />} />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or description..."
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {([['id','Scheme ID'],['name','Name'],['type','Type'],['description','Description'],['validity','Valid Until']] as [SortKey,string][]).map(([key,label]) => (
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
              : paginated.length === 0 ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No schemes found.</td></tr>
              : paginated.map(scheme => (
                <tr key={scheme.id} 
                  onClick={() => router.push(`/schemes/${scheme.id}`)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{scheme.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{scheme.name}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <span style={{ padding: '2px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, background: typeColors[scheme.type]?.bg, color: typeColors[scheme.type]?.text }}>{typeColors[scheme.type]?.label || scheme.type}</span>
                  </td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{scheme.description}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(scheme.validity).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[scheme.status]?.variant} dot>{statusConfig[scheme.status]?.label}</Badge></td>
                  <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                    <button onClick={() => setActionMenu(actionMenu === scheme.id ? null : scheme.id)} style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}><MoreHorizontal size={16} /></button>
                    {actionMenu === scheme.id && (
                      <><div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                        <div className="animate-slide-down" style={{ position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4, width: 160, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden', padding: 4 }}>
                          {[
                            { icon: <Eye size={14} />, label: 'View Details', action: () => { setViewTarget(scheme); setActionMenu(null); } },
                            { icon: <Edit2 size={14} />, label: 'Edit Scheme', action: () => { setEditTarget(scheme); setForm({ name: scheme.name, type: scheme.type, description: scheme.description || '', validity: scheme.validity, status: scheme.status }); setFormError(''); setActionMenu(null); } },
                            { icon: <Trash2 size={14} />, label: 'Delete', action: () => { setDeleteTarget(scheme); setActionMenu(null); }, danger: true },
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
