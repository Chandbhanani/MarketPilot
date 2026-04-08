'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Tag, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Edit2, 
  Trash2, 
  Gift,
  Zap,
  Percent,
  History,
  Info,
  Download
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { supabase, type SchemeRow } from '@/lib/supabase';
import Modal from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/FormField';
import { printPage, downloadFile } from '@/lib/utils';

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'neutral'; label: string; icon: any }> = {
  active: { variant: 'success', label: 'Active', icon: CheckCircle2 },
  scheduled: { variant: 'warning', label: 'Scheduled', icon: Calendar },
  expired: { variant: 'neutral', label: 'Expired', icon: Clock },
};

const typeConfig: Record<string, { bg: string; text: string; label: string; icon: any }> = {
  discount: { bg: 'var(--color-error-bg)', text: 'var(--color-error-text)', label: 'Discount', icon: Percent },
  'buy-get': { bg: 'var(--color-info-bg)', text: 'var(--color-info-text)', label: 'Buy-Get', icon: Gift },
  cashback: { bg: '#f5f3ff', text: '#5b21b6', label: 'Cashback', icon: Zap },
};

export default function SchemeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [scheme, setScheme] = useState<SchemeRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: '', description: '', validity: '', status: '' });
  const [saving, setSaving] = useState(false);

  const fetchScheme = async () => {
    const { data } = await supabase.from('schemes').select('*').eq('id', id).single();
    if (data) {
      setScheme(data);
      setForm({
        name: data.name,
        type: data.type,
        description: data.description || '',
        validity: data.validity,
        status: data.status
      });
    }
    setLoading(false);
  };

  useEffect(() => { fetchScheme(); }, [id]);

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('schemes').update({
      name: form.name,
      type: form.type,
      description: form.description,
      validity: form.validity,
      status: form.status
    }).eq('id', id);
    setSaving(false);
    setIsEditModalOpen(false);
    fetchScheme();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this marketing scheme?')) {
      await supabase.from('schemes').delete().eq('id', id);
      router.push('/schemes');
    }
  };

  const handleExport = () => {
    if (!scheme) return;
    const csv = `Scheme ID,Name,Type,Status,Validity\n${scheme.id},${scheme.name},${scheme.type},${scheme.status},${scheme.validity}`;
    downloadFile(`Scheme_${scheme.id}.csv`, csv);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    await supabase.from('schemes').update({ status: newStatus }).eq('id', id);
    fetchScheme();
  };

  if (loading) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Loading scheme details...</div>;
  if (!scheme) return <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>Scheme not found.</div>;

  const StatusIcon = statusConfig[scheme.status]?.icon || Clock;
  const TypeIcon = typeConfig[scheme.type]?.icon || Tag;

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Navigation */}
      <button 
        onClick={() => router.back()}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, width: 'fit-content' }}
      >
        <ArrowLeft size={16} /> Back to Schemes
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-xl)', background: typeConfig[scheme.type]?.bg || 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: typeConfig[scheme.type]?.text || 'var(--color-primary)' }}>
            <TypeIcon size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{scheme.name}</h1>
              <Badge variant={statusConfig[scheme.status]?.variant} dotLarge>{statusConfig[scheme.status]?.label}</Badge>
            </div>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginTop: 4 }}>
              ID: {scheme.id} • {typeConfig[scheme.type]?.label} Promotion
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button 
            onClick={() => setIsEditModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Edit2 size={16} /> Edit Scheme
          </button>
          <button 
            onClick={() => handleUpdateStatus('active')}
            className="gradient-bg"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <Zap size={16} /> Activate Now
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Validity Card */}
          <div className="card" style={{ padding: 'var(--space-8)', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-8)' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Valid Until</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={20} style={{ color: 'var(--color-primary)' }} />
                <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>{new Date(scheme.validity).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Time Remaining</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Clock size={20} style={{ color: 'var(--color-warning)' }} />
                <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {Math.max(0, Math.ceil((new Date(scheme.validity).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} Days Left
                </p>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="card" style={{ padding: 'var(--space-8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
               <Info size={18} style={{ color: 'var(--color-primary)' }} />
               <h3 style={{ fontWeight: 700, fontSize: '1.125rem' }}>Campaign Description</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.9375rem' }}>
              {scheme.description || 'No detailed description provided for this scheme. Update the scheme to add terms and conditions.'}
            </p>
          </div>

          {/* Perfomance Metrics Placeholder */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
             <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-6)' }}>Current Impact</h3>
             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
                <div style={{ padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', textAlign: 'center' }}>
                   <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: 4 }}>REDEMPTIONS</p>
                   <p style={{ fontSize: '1.5rem', fontWeight: 900 }}>42</p>
                </div>
                <div style={{ padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', textAlign: 'center' }}>
                   <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: 4 }}>AVG VALUE</p>
                   <p style={{ fontSize: '1.5rem', fontWeight: 900 }}>₹850</p>
                </div>
                <div style={{ padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', textAlign: 'center' }}>
                   <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: 4 }}>TOTAL BOOST</p>
                   <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-success)' }}>+12%</p>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Quick Config */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 'var(--space-4)' }}>Quick Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {['active', 'scheduled', 'expired'].map((s) => (
                <button 
                  key={s}
                  onClick={() => handleUpdateStatus(s)}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 'var(--radius-md)', 
                    border: '1px solid var(--border-default)', background: scheme.status === s ? 'var(--bg-primary)' : 'var(--bg-surface)',
                    cursor: 'pointer', textAlign: 'left', opacity: scheme.status === s ? 1 : 0.6
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusConfig[s].variant === 'success' ? 'var(--color-success)' : statusConfig[s].variant === 'warning' ? 'var(--color-warning)' : 'var(--text-tertiary)' }} />
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{statusConfig[s].label}</span>
                  {scheme.status === s && <CheckCircle2 size={14} style={{ marginLeft: 'auto', color: 'var(--color-primary)' }} />}
                </button>
              ))}
            </div>
          </div>

          {/* History */}
          <div className="card" style={{ padding: 'var(--space-6)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-4)' }}>
                <History size={16} />
                <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>History</h3>
             </div>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {[
                  { user: 'Admin', action: 'Created Scheme', time: '2 days ago' },
                  { user: 'System', action: 'Status Auto-Update', time: '1 day ago' },
                ].map((h, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12 }}>
                     <div style={{ width: 2, background: 'var(--border-default)', margin: '4px 0', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: 0, left: -3, width: 8, height: 8, borderRadius: '50%', background: 'var(--border-hover)' }} />
                     </div>
                     <div>
                        <p style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{h.action}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{h.user} • {h.time}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <button 
            onClick={handleExport}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '12px', borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer' }}
          >
            <Download size={18} /> Export Scheme Data
          </button>

          <button 
            onClick={handleDelete}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '12px', borderRadius: 'var(--radius-lg)', background: 'var(--color-error-alpha)', border: '1px solid var(--color-error)', color: 'var(--color-error)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer' }}
          >
            <Trash2 size={18} /> Delete Campaign
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Update Marketing Scheme">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Input label="Scheme Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Select label="Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} options={[{ value: 'discount', label: 'Discount' }, { value: 'buy-get', label: 'Buy-Get' }, { value: 'cashback', label: 'Cashback' }]} />
            <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={[{ value: 'active', label: 'Active' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'expired', label: 'Expired' }]} />
          </div>
          <Textarea label="Campaign Rules & Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <Input label="Expiration Date" type="date" value={form.validity} onChange={e => setForm(f => ({ ...f, validity: e.target.value }))} />
          
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <button onClick={() => setIsEditModalOpen(false)} style={{ padding: '10px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} className="gradient-bg" style={{ padding: '10px 24px', borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Updating...' : 'Apply Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

