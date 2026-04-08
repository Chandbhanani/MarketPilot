'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CreditCard, IndianRupee, Calendar, 
  Clock, Hash, Building2,
  AlertCircle, CheckCircle2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';

export default function NewPayment() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    invoice_id: '',
    retailer: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    method: 'UPI',
    status: 'completed' as const,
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
        .from('payments')
        .insert([{
          ...form,
          amount: parseFloat(form.amount),
        }]);

      if (error) throw error;
      router.push('/payments');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to record payment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormLayout
      title="Record New Payment"
      subtitle="Register a transaction from a retailer"
      onSave={handleCreate}
      saving={saving}
      saveLabel="Record Payment"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Transaction Details" 
          description="Identify the retailer and related billing"
          icon={<Building2 size={20} />}
        >
          <FormGrid>
            <Input 
              label="Retailer Name" 
              value={form.retailer} 
              onChange={e => setForm(p => ({ ...p, retailer: e.target.value }))} 
              placeholder="e.g. Modern Retailers" 
            />
            <Input 
              label="Invoice ID" 
              value={form.invoice_id} 
              onChange={e => setForm(p => ({ ...p, invoice_id: e.target.value }))} 
              placeholder="e.g. INV-1001 (Optional)" 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Payment Method & Amount" 
          description="Value and transfer mechanism"
          icon={<CreditCard size={20} />}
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
              placeholder="0.00" 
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
              label="Staus" 
              value={form.status} 
              onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} 
              options={[
                { value: 'completed', label: 'Completed' },
                { value: 'pending', label: 'Pending' },
                { value: 'failed', label: 'Failed' }
              ]} 
            />
          </FormGrid>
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
