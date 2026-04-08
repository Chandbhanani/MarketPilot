'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FileText, Building2, Calendar, 
  Tag, IndianRupee, Hash,
  AlertCircle 
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';

export default function NewInvoice() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    invoice_number: `INV-${Date.now().toString().slice(-4)}`,
    retailer: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    status: 'pending' as const,
    due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
  });

  const handleCreate = async () => {
    if (!form.retailer || !form.amount) {
      setFormError('Retailer and amount are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const { error } = await supabase
        .from('invoices')
        .insert([{
          ...form,
          amount: parseFloat(form.amount),
        }]);

      if (error) throw error;
      router.push('/invoices');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormLayout
      title="Create New Invoice"
      subtitle="Issue a new billing document for a retailer"
      onSave={handleCreate}
      saving={saving}
      saveLabel="Generate Invoice"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Basic Information" 
          description="Primary identifying information for this invoice"
          icon={<Hash size={20} />}
        >
          <FormGrid>
            <Input 
              label="Invoice Number" 
              value={form.invoice_number} 
              onChange={e => setForm(p => ({ ...p, invoice_number: e.target.value }))} 
              placeholder="e.g. INV-2026-001" 
            />
            <Input 
              label="Retailer Name" 
              value={form.retailer} 
              onChange={e => setForm(p => ({ ...p, retailer: e.target.value }))} 
              placeholder="e.g. Reliance Fresh" 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Timeline & Status" 
          description="When this invoice was issued and its current state"
          icon={<Calendar size={20} />}
        >
          <FormGrid>
            <Input 
              label="Issue Date" 
              type="date" 
              value={form.date} 
              onChange={e => setForm(p => ({ ...p, date: e.target.value }))} 
            />
            <Input 
              label="Due Date" 
              type="date" 
              value={form.due_date} 
              onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} 
            />
          </FormGrid>
          <Select 
            label="Current Status" 
            value={form.status} 
            onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} 
            options={[
              { value: 'pending', label: 'Pending Payment' },
              { value: 'paid', label: 'Fully Paid' },
              { value: 'overdue', label: 'Overdue' }
            ]} 
          />
        </FormSection>

        <FormSection 
          title="Financial Summary" 
          description="Total amount due for this billing cycle"
          icon={<IndianRupee size={20} />}
        >
          <Input 
            label="Total Amount (₹)" 
            type="number" 
            min="0" 
            value={form.amount} 
            onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} 
            placeholder="0.00" 
          />
        </FormSection>

        {formError && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px', borderRadius: '16px', background: '#fef2f2', border: '1.5px solid #fee2e2', color: '#dc2626', fontSize: '0.875rem', fontWeight: 600, marginTop: 'var(--space-4)' }}>
            <AlertCircle size={18} /> {formError}
          </div>
        )}
      </div>
    </FormLayout>
  );
}
