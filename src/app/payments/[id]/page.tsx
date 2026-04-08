'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  CreditCard, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Edit2, 
  Trash2, 
  Download,
  Printer,
  ExternalLink,
  ShieldCheck,
  Receipt
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { supabase, type PaymentRow, type OrderRow } from '@/lib/supabase';
import Modal from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/FormField';
import { printPage, downloadFile } from '@/lib/utils';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'error'; label: string; icon: any }> = {
  completed: { variant: 'success', label: 'Completed', icon: CheckCircle2 },
  pending: { variant: 'warning', label: 'Pending', icon: Clock },
  failed: { variant: 'error', label: 'Failed', icon: XCircle },
};

const methodColors: Record<string, string> = { 
  UPI: '#10b981', 
  'Bank Transfer': '#2563eb', 
  Cash: '#f59e0b', 
  Cheque: '#7c3aed' 
};

export default function PaymentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [payment, setPayment] = useState<PaymentRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form, setForm] = useState({ retailer: '', date: '', amount: '', method: '', status: '', invoice_id: '' });
  const [saving, setSaving] = useState(false);

  const fetchPayment = async () => {
    const { data } = await supabase.from('payments').select('*').eq('id', id).single();
    if (data) {
      setPayment(data);
      setForm({
        retailer: data.retailer,
        date: data.date,
        amount: String(data.amount),
        method: data.method,
        status: data.status,
        invoice_id: data.invoice_id || ''
      });
    }
    setLoading(false);
  };

  useEffect(() => { fetchPayment(); }, [id]);

  const handleUpdateStatus = async (newStatus: string) => {
    await supabase.from('payments').update({ status: newStatus }).eq('id', id);
    fetchPayment();
  };

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('payments').update({
      retailer: form.retailer,
      date: form.date,
      amount: parseFloat(form.amount),
      method: form.method,
      status: form.status,
      invoice_id: form.invoice_id || null
    }).eq('id', id);
    setSaving(false);
    setIsEditModalOpen(false);
    fetchPayment();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this payment record?')) {
      await supabase.from('payments').delete().eq('id', id);
      router.push('/payments');
    }
  };

  const handleDownload = () => {
    if (!payment) return;
    const csv = `Payment ID,Retailer,Date,Amount,Method,Status\n${payment.id},${payment.retailer},${payment.date},${payment.amount},${payment.method},${payment.status}`;
    downloadFile(`Payment_${payment.id}.csv`, csv);
  };

  if (loading) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading payment details...</div>;
  if (!payment) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Payment record not found.</div>;

  const StatusIcon = statusConfig[payment.status]?.icon || Clock;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Navigation */}
      <button 
        onClick={() => router.back()}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, width: 'fit-content' }}
      >
        <ArrowLeft size={16} /> Back to Payments
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-xl)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Receipt size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{payment.id}</h1>
              <Badge variant={statusConfig[payment.status]?.variant} dotLarge>{statusConfig[payment.status]?.label}</Badge>
            </div>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginTop: 4 }}>
              Payment from {payment.retailer}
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
            onClick={handleDownload}
            className="gradient-bg"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Download size={16} /> Receipt CSV
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Summary Card */}
          <div className="card" style={{ padding: 'var(--space-8)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-8)' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Amount Paid</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>{fmt(Number(payment.amount))}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Method</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                 <div style={{ width: 8, height: 8, borderRadius: '50%', background: methodColors[payment.method] || 'var(--text-tertiary)' }} />
                 <p style={{ fontSize: '1.125rem', fontWeight: 700 }}>{payment.method}</p>
              </div>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Date</p>
              <p style={{ fontSize: '1.125rem', fontWeight: 700 }}>{new Date(payment.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Verification Details */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-5) var(--space-6)', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Transaction Insights</h3>
              <Badge variant="info">Verified</Badge>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {[
                  { label: 'Payment ID', value: payment.id },
                  { label: 'Invoice Reference', value: payment.invoice_id || 'Direct Payment', action: payment.invoice_id ? () => router.push(`/invoices/${payment.invoice_id}`) : undefined },
                  { label: 'Retailer', value: payment.retailer },
                  { label: 'Merchant Ref', value: 'TXN-' + payment.id.split('-')[1] + 'XP92' },
                ].map((row, i) => (
                  <tr key={row.label} style={{ borderBottom: i === 3 ? 'none' : '1px solid var(--border-default)' }}>
                    <td style={{ padding: 'var(--space-4) var(--space-6)', fontSize: '0.875rem', color: 'var(--text-secondary)', width: '40%' }}>{row.label}</td>
                    <td style={{ padding: 'var(--space-4) var(--space-6)', fontSize: '0.875rem', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {String(row.value)}
                        {row.action && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); row.action?.(); }}
                            style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'flex' }}
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Status Tracker */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 'var(--space-4)' }}>Payment Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div style={{ 
                  width: 44, height: 44, borderRadius: 'var(--radius-lg)', 
                  background: payment.status === 'completed' ? 'var(--color-success-bg)' : 'var(--bg-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: payment.status === 'completed' ? 'var(--color-success)' : 'var(--text-tertiary)'
                }}>
                  <StatusIcon size={22} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1rem' }}>{statusConfig[payment.status]?.label}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {payment.status === 'completed' ? 'Settled in bank account' : 'Awaiting clearance'}
                  </p>
                </div>
              </div>
              <div style={{ height: 1, background: 'var(--border-default)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--color-success)', fontSize: '0.75rem', fontWeight: 600 }}>
                <ShieldCheck size={14} /> Encrypted Transaction Secure
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h1 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 'var(--space-4)' }}>Manage</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <button 
                onClick={printPage}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left' }} 
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-primary)'} onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Printer size={16} /> Print Receipt
              </button>
              <button 
                onClick={handleDelete}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', color: 'var(--color-error)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-error-alpha)'} onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Trash2 size={16} /> Rollback Transaction
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Payment Record">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Input 
            label="Retailer Name" 
            value={form.retailer} 
            onChange={e => setForm(f => ({ ...f, retailer: e.target.value }))} 
          />
          <Input 
            label="Invoice Reference" 
            value={form.invoice_id} 
            onChange={e => setForm(f => ({ ...f, invoice_id: e.target.value }))} 
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Input 
              label="Date" 
              type="date" 
              value={form.date} 
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))} 
            />
            <Input 
              label="Amount (₹)" 
              type="number" 
              value={form.amount} 
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} 
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Select 
              label="Method" 
              value={form.method} 
              onChange={e => setForm(f => ({ ...f, method: e.target.value }))} 
              options={['UPI', 'Bank Transfer', 'Cash', 'Cheque'].map(m => ({ value: m, label: m }))} 
            />
            <Select 
              label="Status" 
              value={form.status} 
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))} 
              options={[{ value: 'completed', label: 'Completed' }, { value: 'pending', label: 'Pending' }, { value: 'failed', label: 'Failed' }]} 
            />
          </div>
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
