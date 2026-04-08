'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Truck, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Edit2, 
  Trash2, 
  Download,
  Package,
  ShoppingCart,
  History,
  Info,
  PackageCheck,
  AlertTriangle
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { supabase, type PurchaseOrderRow } from '@/lib/supabase';
import Modal from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/FormField';
import { printPage, downloadFile } from '@/lib/utils';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'info' | 'error'; label: string; icon: any }> = {
  received: { variant: 'success', label: 'Received', icon: CheckCircle2 },
  'partially-received': { variant: 'warning', label: 'Partial', icon: AlertTriangle },
  ordered: { variant: 'info', label: 'Ordered', icon: ShoppingCart },
  cancelled: { variant: 'error', label: 'Cancelled', icon: XCircle },
};

export default function PurchaseOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [po, setPo] = useState<PurchaseOrderRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form, setForm] = useState({ supplier: '', date: '', total_items: '', total_amount: '', status: '' });
  const [saving, setSaving] = useState(false);

  const fetchPO = async () => {
    const { data } = await supabase.from('purchase_orders').select('*').eq('id', id).single();
    if (data) {
      setPo(data);
      setForm({
        supplier: data.supplier,
        date: data.date,
        total_items: String(data.total_items),
        total_amount: String(data.total_amount),
        status: data.status
      });
    }
    setLoading(false);
  };

  useEffect(() => { fetchPO(); }, [id]);

  const handleUpdateStatus = async (newStatus: string) => {
    await supabase.from('purchase_orders').update({ status: newStatus }).eq('id', id);
    fetchPO();
  };

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('purchase_orders').update({
      supplier: form.supplier,
      date: form.date,
      total_items: parseInt(form.total_items),
      total_amount: parseFloat(form.total_amount),
      status: form.status
    }).eq('id', id);
    setSaving(false);
    setIsEditModalOpen(false);
    fetchPO();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to cancel and delete this purchase order?')) {
      await supabase.from('purchase_orders').delete().eq('id', id);
      router.push('/purchasing');
    }
  };

  const handleExport = () => {
    if (!po) return;
    const csv = `PO ID,Supplier,Date,Items,Amount,Status\n${po.id},${po.supplier},${po.date},${po.total_items},${po.total_amount},${po.status}`;
    downloadFile(`PO_${po.id}.csv`, csv);
  };

  if (loading) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading PO details...</div>;
  if (!po) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Purchase order not found.</div>;

  const StatusIcon = statusConfig[po.status]?.icon || Clock;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Navigation */}
      <button 
        onClick={() => router.back()}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, width: 'fit-content' }}
      >
        <ArrowLeft size={16} /> Back to Purchasing
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-xl)', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
            <Truck size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{po.id}</h1>
              <Badge variant={statusConfig[po.status]?.variant} dotLarge>{statusConfig[po.status]?.label}</Badge>
            </div>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginTop: 4 }}>
              Supplier: {po.supplier}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button 
            onClick={() => setIsEditModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Edit2 size={16} /> Edit PO
          </button>
          {po.status !== 'received' && (
            <button 
              onClick={() => handleUpdateStatus('received')}
              className="gradient-bg"
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
            >
              <PackageCheck size={16} /> Mark Received
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Summary Card */}
          <div className="card" style={{ padding: 'var(--space-8)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-8)' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Order Value</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>{fmt(Number(po.total_amount))}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Total Items</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                 <Package size={20} style={{ color: 'var(--text-tertiary)' }} />
                 <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>{po.total_items}</p>
              </div>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Order Date</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>{new Date(po.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Logistics Details */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-5) var(--space-6)', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Supplier Information</h3>
              <Badge variant="primary" dot>Primary Partner</Badge>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {[
                  { label: 'PO Reference', value: po.id },
                  { label: 'Vendor Name', value: po.supplier },
                  { label: 'Estimated Delivery', value: '48 Hours' },
                  { label: 'Procurement Type', value: 'Direct Replenishment' },
                ].map((row, i) => (
                  <tr key={row.label} style={{ borderBottom: i === 3 ? 'none' : '1px solid var(--border-default)' }}>
                    <td style={{ padding: 'var(--space-4) var(--space-6)', fontSize: '0.875rem', color: 'var(--text-secondary)', width: '40%' }}>{row.label}</td>
                    <td style={{ padding: 'var(--space-4) var(--space-6)', fontSize: '0.875rem', fontWeight: 600 }}>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Items Preview */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
             <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-6)' }}>Order Composition</h3>
             <div style={{ height: 120, border: '2px dashed var(--border-default)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', gap: 8 }}>
                <Info size={24} />
                <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>Manifest upload functionality coming soon.</p>
             </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Fulfillment Status */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 'var(--space-4)' }}>Fulfillment</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div style={{ 
                  width: 44, height: 44, borderRadius: 'var(--radius-lg)', 
                  background: po.status === 'received' ? 'var(--color-success-bg)' : 'var(--bg-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: po.status === 'received' ? 'var(--color-success)' : 'var(--text-tertiary)'
                }}>
                  <StatusIcon size={22} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1rem' }}>{statusConfig[po.status]?.label}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {po.status === 'received' ? 'Inventory updated' : 'Pending warehouse check'}
                  </p>
                </div>
              </div>
              <div style={{ height: 1, background: 'var(--border-default)' }} />
              <button 
                onClick={() => handleUpdateStatus('cancelled')}
                disabled={po.status === 'cancelled' || po.status === 'received'}
                style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'none', color: 'var(--color-error)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', opacity: (po.status === 'cancelled' || po.status === 'received') ? 0.4 : 1 }}
              >
                Cancel Order
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-4)' }}>
                <History size={16} />
                <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Procurement Log</h3>
             </div>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {[
                  { action: 'PO Generated', time: 'Ordered on ' + new Date(po.date).toLocaleDateString() },
                  { action: 'Supplier Acknowledged', time: 'In progress' },
                ].map((h, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12 }}>
                     <div style={{ width: 2, background: 'var(--border-default)', margin: '4px 0', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: 0, left: -3, width: 8, height: 8, borderRadius: '50%', background: 'var(--border-hover)' }} />
                     </div>
                     <div>
                        <p style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{h.action}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{h.time}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <button 
            onClick={handleExport}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '12px', borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer' }}
          >
            <Download size={18} /> Export PO Manifest
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Update Purchase Order">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Input label="Supplier Name" value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Input label="Order Date" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={[{ value: 'ordered', label: 'Ordered' }, { value: 'received', label: 'Received' }, { value: 'partially-received', label: 'Partially Received' }, { value: 'cancelled', label: 'Cancelled' }]} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Input label="Items Count" type="number" value={form.total_items} onChange={e => setForm(f => ({ ...f, total_items: e.target.value }))} />
            <Input label="Total Amount (₹)" type="number" value={form.total_amount} onChange={e => setForm(f => ({ ...f, total_amount: e.target.value }))} />
          </div>
          
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <button onClick={() => setIsEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} className="gradient-bg" style={{ padding: '10px 24px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving...' : 'Save PO'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
