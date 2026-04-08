'use client';

import {
  ShoppingCart, Clock, CheckCircle2, Package, Plus,
  MoreHorizontal, Eye, Edit2, Trash2, X,
  ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp, ChevronDown, Search,
  AlertCircle,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';
import { supabase, type OrderRow } from '@/lib/supabase';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PAGE_SIZE = 10;
const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
type SortKey = keyof OrderRow;
type SortDir = 'asc' | 'desc';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const statusConfig: Record<string, { variant: 'success' | 'info' | 'warning' | 'neutral' | 'error'; label: string }> = {
  delivered: { variant: 'success', label: 'Delivered' },
  shipped: { variant: 'info', label: 'Shipped' },
  processing: { variant: 'warning', label: 'Processing' },
  pending: { variant: 'neutral', label: 'Pending' },
  cancelled: { variant: 'error', label: 'Cancelled' },
};

type FormState = { retailer: string; retailer_id: string; date: string; items: string; amount: string; status: string; };
const emptyForm: FormState = { retailer: '', retailer_id: '', date: new Date().toISOString().split('T')[0], items: '', amount: '', status: 'pending' };

export default function OrdersPage() {
  const [data, setData] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [editOrder, setEditOrder] = useState<OrderRow | null>(null);
  const [viewOrder, setViewOrder] = useState<OrderRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OrderRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState('');

  // Auto-generate invoice when order moves to processing, send to retailer when delivered
  const handleStatusUpdate = async (order: OrderRow, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', order.id);
    setActionMenu(null);

    if (newStatus === 'processing') {
      // Check if invoice already exists for this order
      const { data: existing } = await supabase.from('invoices').select('id').eq('order_id', order.id).maybeSingle();
      if (!existing) {
        // Fetch order items
        const { data: items } = await supabase.from('order_items').select('*').eq('order_id', order.id);
        const today = new Date().toISOString().split('T')[0];
        const due = new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0];
        const invId = 'INV-' + Math.floor(10000 + Math.random() * 90000);
        
        // Get session for wholesaler_id
        const { getSession } = await import('@/lib/auth');
        const session = getSession();

        await supabase.from('invoices').insert({
          id: invId,
          order_id: order.id,
          retailer: order.retailer,
          retailer_id: order.retailer_id || null,
          wholesaler_id: session?.id || null,
          date: today,
          due_date: due,
          amount: order.amount,
          status: 'unpaid',
          sent_to_retailer: false,
        });

        // Link order items to invoice
        if (items?.length) {
          await supabase.from('order_items').update({ invoice_id: invId })
            .eq('order_id', order.id);
        }
      }
    }

    if (newStatus === 'delivered') {
      // Mark invoice as sent to retailer
      const { data: inv } = await supabase.from('invoices').select('id, retailer_id').eq('order_id', order.id).maybeSingle();
      if (inv) {
        await supabase.from('invoices').update({ sent_to_retailer: true }).eq('id', inv.id);
        // Notify retailer
        if (inv.retailer_id) {
          await supabase.from('retailer_notifications').insert({
            retailer_id: inv.retailer_id,
            title: 'Order Delivered — Bill Ready',
            message: `Your order ${order.id} has been delivered. Your bill is now available. Pay the remaining 50% balance.`,
            type: 'payment',
          });
        }
      }
    }

    await refresh();
  };

  const refresh = async () => {
    // Fetch session to get wholesaler's own ID for filtering
    const { getSession } = await import('@/lib/auth');
    const session = getSession();
    let query = supabase.from('orders').select('*').order('date', { ascending: false });
    // Show orders for this wholesaler's linked retailers (wholesaler_id = me)
    if (session?.role === 'wholesaler') {
      query = query.eq('wholesaler_id', session.id);
    }
    const { data: rows } = await query;
    if (rows) setData(rows);
    setLoading(false);
  };
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    let d = [...data];
    if (search) { const q = search.toLowerCase(); d = d.filter(o => o.id.toLowerCase().includes(q) || o.retailer.toLowerCase().includes(q)); }
    d.sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      const cmp = typeof av === 'number' ? (av - (bv as number)) : String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return d;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const handleSort = (key: SortKey) => { if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(key); setSortDir('asc'); } setPage(1); };
  const SI = ({ col }: { col: SortKey }) => { if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />; return sortDir === 'asc' ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} /> : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />; };

  const openCreate = () => { setForm(emptyForm); setFormError(''); setShowCreate(true); };
  const openEdit = (o: OrderRow) => { setEditOrder(o); setForm({ retailer: o.retailer, retailer_id: o.retailer_id || '', date: o.date, items: String(o.items), amount: String(o.amount), status: o.status }); setFormError(''); };

  const handleSave = async () => {
    if (!form.retailer || !form.date || !form.items || !form.amount) { setFormError('All fields are required.'); return; }
    setSaving(true);
    if (editOrder) {
      await supabase.from('orders').update({ retailer: form.retailer, retailer_id: form.retailer_id, date: form.date, items: parseInt(form.items), amount: parseFloat(form.amount), status: form.status }).eq('id', editOrder.id);
      setEditOrder(null);
    } else {
      const id = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
      await supabase.from('orders').insert({ id, retailer: form.retailer, retailer_id: form.retailer_id, date: form.date, items: parseInt(form.items), amount: parseFloat(form.amount), status: form.status });
      setShowCreate(false);
    }
    setSaving(false);
    await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from('orders').delete().eq('id', deleteTarget.id);
    setDeleteTarget(null);
    await refresh();
  };



  const formContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <FormSection 
        title="Customer Details" 
        description="Information about the retailer placing the order"
        icon={<Package size={18} />}
      >
        <FormGrid>
          <Input 
            label="Retailer Name" 
            value={form.retailer} 
            onChange={e => setForm(p => ({ ...p, retailer: e.target.value }))} 
            placeholder="e.g. Reliance Fresh" 
            hint="Full business name" 
          />
          <Input 
            label="Retailer ID" 
            value={form.retailer_id || ''} 
            onChange={e => setForm(p => ({ ...p, retailer_id: e.target.value }))} 
            placeholder="e.g. RET-001" 
          />
        </FormGrid>
      </FormSection>

      <FormSection 
        title="Order Details" 
        description="Schedule and financial targets"
        icon={<ShoppingCart size={18} />}
      >
        <FormGrid>
          <Input 
            label="Order Date" 
            type="date" 
            value={form.date} 
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))} 
          />
          <Input 
            label="Order Amount (₹)" 
            type="number" 
            min="0" 
            value={form.amount} 
            onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} 
            placeholder="e.g. 25000" 
            hint="Total order value" 
          />
        </FormGrid>
        <FormGrid>
          <Input 
            label="Number of Items" 
            type="number" 
            min="1" 
            value={form.items} 
            onChange={e => setForm(p => ({ ...p, items: e.target.value }))} 
            placeholder="e.g. 10" 
          />
          <Select 
            label="Priority Status" 
            value={form.status} 
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))} 
            options={STATUS_OPTIONS} 
          />
        </FormGrid>
      </FormSection>

      {formError && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 'var(--radius-lg)', background: 'var(--color-error-alpha)', border: '1px solid var(--color-error)', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 500 }}>
          <AlertCircle size={14} /> {formError}
        </div>
      )}
      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border-default)', marginTop: 'var(--space-2)' }}>
        <button 
          onClick={() => { setShowCreate(false); setEditOrder(null); }} 
          style={{ padding: '10px 24px', fontSize: '0.875rem', fontWeight: 600, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-primary)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-surface)'}
        >
          Cancel
        </button>
        <button 
          onClick={handleSave} 
          disabled={saving} 
          className="gradient-bg" 
          style={{ padding: '10px 28px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)' }}
        >
          {saving ? 'Saving…' : editOrder ? 'Update Order' : 'Create Order'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Order" size="md">{formContent}</Modal>
      {/* Edit Modal */}
      <Modal isOpen={!!editOrder} onClose={() => setEditOrder(null)} title="Edit Order" size="md">{formContent}</Modal>

      {/* View Details Modal */}
      <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title="Order Details" size="sm">
        {viewOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {[['Order ID', viewOrder.id], ['Retailer', viewOrder.retailer], ['Date', new Date(viewOrder.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })], ['Items', viewOrder.items], ['Amount', fmt(Number(viewOrder.amount))]].map(([k, v]) => (
              <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{String(v)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Status</span>
              <Badge variant={statusConfig[viewOrder.status]?.variant} dot>{statusConfig[viewOrder.status]?.label}</Badge>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              {STATUS_OPTIONS.filter(s => s.value !== viewOrder.status).map(s => (
                <button key={s.value} onClick={() => { handleStatusUpdate(viewOrder, s.value); setViewOrder(null); }}
                  style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>
                  Move to {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Order" size="sm">
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>
          Are you sure you want to delete <strong>{deleteTarget?.id}</strong>? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteTarget(null)} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleDelete} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--color-error)', color: '#fff', cursor: 'pointer' }}>Delete</button>
        </div>
      </Modal>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Orders</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Track and manage retailer orders</p>
        </div>
        <button onClick={() => router.push('/orders/new')} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
          <Plus size={16} /> Create Order
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total Orders" value={loading ? '…' : data.length} icon={<ShoppingCart size={20} style={{ color: 'var(--color-info)' }} />} trend={{ value: 8, label: 'from last month' }} />
        <StatCard title="Pending" value={loading ? '…' : data.filter(o => o.status === 'pending').length} icon={<Clock size={20} style={{ color: 'var(--color-warning)' }} />} />
        <StatCard title="Delivered" value={loading ? '…' : data.filter(o => o.status === 'delivered').length} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} />
        <StatCard title="Revenue" value={loading ? '…' : fmt(data.reduce((a, o) => a + Number(o.amount), 0))} icon={<Package size={20} style={{ color: '#fff' }} />} gradient />
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by order ID or retailer..."
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {(['id','retailer','date','items','amount'] as SortKey[]).map(key => (
                  <th key={key} onClick={() => handleSort(key)} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{key === 'id' ? 'Order ID' : key.charAt(0).toUpperCase() + key.slice(1)} <SI col={key} /></span>
                  </th>
                ))}
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: 100 }}>Status</th>
                <th style={{ width: 48 }} />
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              : paginated.length === 0 ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No orders found.</td></tr>
              : paginated.map(order => (
                <tr key={order.id} 
                  onClick={() => router.push(`/orders/${order.id}`)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{order.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>{order.retailer}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{order.items}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{fmt(Number(order.amount))}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[order.status]?.variant} dot>{statusConfig[order.status]?.label}</Badge></td>
                  <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                    <button onClick={e => { e.stopPropagation(); setActionMenu(actionMenu === order.id ? null : order.id); }}
                      style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}>
                      <MoreHorizontal size={16} />
                    </button>
                    {actionMenu === order.id && (
                      <><div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                        <div className="animate-slide-down" style={{ position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4, width: 175, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden', padding: 4 }}>
                          {[
                            { icon: <Eye size={14} />, label: 'View Details', color: 'var(--text-secondary)', action: () => { setViewOrder(order); setActionMenu(null); } },
                            { icon: <Edit2 size={14} />, label: 'Edit Order', color: 'var(--text-secondary)', action: () => { openEdit(order); setActionMenu(null); } },
                            { icon: <Trash2 size={14} />, label: 'Delete', color: 'var(--color-error)', action: () => { setDeleteTarget(order); setActionMenu(null); } },
                          ].map(a => (
                            <button key={a.label} onClick={a.action} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', fontSize: '0.8125rem', color: a.color, background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 4 }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-primary)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>{a.icon} {a.label}</button>
                          ))}
                          <div style={{ borderTop: '1px solid var(--border-default)', margin: '4px 0' }} />
                          <p style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', padding: '4px 12px', fontWeight: 500 }}>UPDATE STATUS</p>
                          {STATUS_OPTIONS.filter(s => s.value !== order.status).map(s => (
                            <button key={s.value} onClick={() => handleStatusUpdate(order, s.value)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', fontSize: '0.8125rem', color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 4 }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-primary)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusConfig[s.value]?.variant === 'success' ? 'var(--color-success)' : statusConfig[s.value]?.variant === 'error' ? 'var(--color-error)' : statusConfig[s.value]?.variant === 'info' ? 'var(--color-info)' : statusConfig[s.value]?.variant === 'warning' ? 'var(--color-warning)' : 'var(--color-neutral)', flexShrink: 0 }} />
                              {s.label}
                            </button>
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
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page===1?'not-allowed':'pointer', opacity: page===1?0.4:1 }}><ChevronLeft size={15} /></button>
              {Array.from({ length: totalPages }, (_, i) => i+1).map(p => (<button key={p} onClick={() => setPage(p)} className={p===page?'gradient-bg':''} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer', color: p===page?'#fff':'var(--text-secondary)', background: p===page?undefined:'transparent' }}>{p}</button>))}
              <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page===totalPages?'not-allowed':'pointer', opacity: page===totalPages?0.4:1 }}><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
