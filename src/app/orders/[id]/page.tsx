'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Calendar, 
  Clock, 
  Package, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  MoreVertical,
  Download,
  Printer
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { supabase, type OrderRow } from '@/lib/supabase';
import Modal from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/FormField';
import { printPage, downloadFile } from '@/lib/utils';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const statusConfig: Record<string, { variant: 'success' | 'info' | 'warning' | 'neutral' | 'error'; label: string; icon: any }> = {
  delivered: { variant: 'success', label: 'Delivered', icon: CheckCircle2 },
  shipped: { variant: 'info', label: 'Shipped', icon: Package },
  processing: { variant: 'warning', label: 'Processing', icon: Clock },
  pending: { variant: 'neutral', label: 'Pending', icon: Clock },
  cancelled: { variant: 'error', label: 'Cancelled', icon: XCircle },
};

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form, setForm] = useState({ retailer: '', date: '', items: '', amount: '', status: '' });
  const [saving, setSaving] = useState(false);
  const [relatedInvoiceId, setRelatedInvoiceId] = useState<string | null>(null);

  const fetchOrder = async () => {
    const { data } = await supabase.from('orders').select('*').eq('id', id).single();
    if (data) {
      setOrder(data);
      setForm({
        retailer: data.retailer,
        date: data.date,
        items: String(data.items),
        amount: String(data.amount),
        status: data.status
      });
      // Find related invoice
      const { data: inv } = await supabase.from('invoices').select('id').eq('order_id', id).maybeSingle();
      if (inv) setRelatedInvoiceId(inv.id);
    }
    setLoading(false);
  };

  useEffect(() => { fetchOrder(); }, [id]);

  const handleUpdateStatus = async (newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    fetchOrder();
  };

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('orders').update({
      retailer: form.retailer,
      date: form.date,
      items: parseInt(form.items),
      amount: parseFloat(form.amount),
      status: form.status
    }).eq('id', id);
    setSaving(false);
    setIsEditModalOpen(false);
    fetchOrder();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this order?')) {
      await supabase.from('orders').delete().eq('id', id);
      router.push('/orders');
    }
  };

  const handleExport = () => {
    if (!order) return;
    const csv = `Order ID,Retailer,Date,Items,Amount,Status\n${order.id},${order.retailer},${order.date},${order.items},${order.amount},${order.status}`;
    downloadFile(`Order_${order.id}.csv`, csv);
  };

  const handleViewInvoice = () => {
    if (relatedInvoiceId) {
      router.push(`/invoices/${relatedInvoiceId}`);
    } else {
      alert('No invoice found for this order yet.');
    }
  };

  if (loading) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading order details...</div>;
  if (!order) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Order not found.</div>;

  const StatusIcon = statusConfig[order.status]?.icon || Clock;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Navigation */}
      <button 
        onClick={() => router.back()}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, width: 'fit-content' }}
      >
        <ArrowLeft size={16} /> Back to Orders
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-xl)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <ShoppingCart size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{order.id}</h1>
              <Badge variant={statusConfig[order.status]?.variant} dotLarge>{statusConfig[order.status]?.label}</Badge>
            </div>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginTop: 4 }}>
              Created on {new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button 
            onClick={() => setIsEditModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Edit2 size={16} /> Edit
          </button>
          <button 
            onClick={handleExport}
            className="gradient-bg"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Summary Card */}
          <div className="card" style={{ padding: 'var(--space-8)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-8)' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Retailer</p>
              <p style={{ fontSize: '1.125rem', fontWeight: 700 }}>{order.retailer}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Total Items</p>
              <p style={{ fontSize: '1.125rem', fontWeight: 700 }}>{order.items} Items</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Order Value</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>{fmt(Number(order.amount))}</p>
            </div>
          </div>

          {/* Details Section Placeholder */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-5) var(--space-6)', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Order Highlights</h3>
              <button 
                onClick={handleViewInvoice}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}
              >
                View Invoice
              </button>
            </div>
            <div style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                  <Package size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Standard Packaging</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Verified and ready for dispatch</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)' }}>
                  <CheckCircle2 size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Payment Confirmed</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Electronic receipt generated</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Status Tracker */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 'var(--space-5)' }}>Order Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {STATUS_OPTIONS.map((opt) => {
                const isActive = order.status === opt.value;
                return (
                  <button 
                    key={opt.value}
                    onClick={() => handleUpdateStatus(opt.value)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 'var(--space-3)', 
                      padding: 'var(--space-3)', 
                      borderRadius: 'var(--radius-lg)', 
                      border: isActive ? '1px solid var(--color-primary)' : '1px solid var(--border-default)', 
                      background: isActive ? 'var(--color-primary-alpha)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ 
                      width: 10, 
                      height: 10, 
                      borderRadius: '50%', 
                      background: isActive ? 'var(--color-primary)' : 'var(--border-hover)',
                      boxShadow: isActive ? '0 0 0 4px var(--color-primary-alpha)' : 'none'
                    }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      {opt.label}
                    </span>
                    {isActive && <CheckCircle2 size={16} style={{ marginLeft: 'auto', color: 'var(--color-primary)' }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 'var(--space-4)' }}>Management</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <button 
                onClick={printPage}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left' }} 
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-primary)'} onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Printer size={16} /> Print Order Receipt
              </button>
              <button 
                onClick={handleDelete}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-error-alpha)'} onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Trash2 size={16} /> Delete Order Record
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Order Details">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Input 
            label="Retailer Name" 
            value={form.retailer} 
            onChange={e => setForm(f => ({ ...f, retailer: e.target.value }))} 
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Input 
              label="Date" 
              type="date" 
              value={form.date} 
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))} 
            />
            <Input 
              label="Items" 
              type="number" 
              value={form.items} 
              onChange={e => setForm(f => ({ ...f, items: e.target.value }))} 
            />
          </div>
          <Input 
            label="Amount (₹)" 
            type="number" 
            value={form.amount} 
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} 
          />
          <Select 
            label="Status" 
            value={form.status} 
            onChange={e => setForm(f => ({ ...f, status: e.target.value }))} 
            options={STATUS_OPTIONS} 
          />
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <button 
              onClick={() => setIsEditModalOpen(false)}
              style={{ padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="gradient-bg"
              style={{ padding: '10px 24px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', opacity: saving ? 0.7 : 1 }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
