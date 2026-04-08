'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Truck, Package, IndianRupee, 
  Calendar, Building2, Hash,
  AlertCircle, PackageCheck
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';

export default function NewPurchasing() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    supplier: '',
    date: new Date().toISOString().split('T')[0],
    total_amount: '',
    total_items: '',
    status: 'ordered' as const,
  });

  const handleCreate = async () => {
    if (!form.supplier || !form.total_amount) {
      setFormError('Supplier and amount are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const { error } = await supabase
        .from('purchase_orders')
        .insert([{
          ...form,
          total_amount: parseFloat(form.total_amount),
          total_items: parseInt(form.total_items),
        }]);

      if (error) throw error;
      router.push('/purchasing');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create purchase order');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormLayout
      title="Create Purchase Order"
      subtitle="Stock up your inventory from suppliers"
      onSave={handleCreate}
      saving={saving}
      saveLabel="Generate PO"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Supplier Information" 
          description="Identify the vendor for this purchase"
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
              label="Expected Status" 
              value={form.status} 
              onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} 
              options={[
                { value: 'ordered', label: 'Ordered' },
                { value: 'received', label: 'Received' },
                { value: 'partially-received', label: 'Partially Received' }
              ]} 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Payload Details" 
          description="Quantity and total cost of the order"
          icon={<Package size={20} />}
        >
          <FormGrid>
            <Input 
              label="Total Items" 
              type="number" 
              min="1" 
              value={form.total_items} 
              onChange={e => setForm(p => ({ ...p, total_items: e.target.value }))} 
              placeholder="0" 
            />
            <Input 
              label="Total Estimate (₹)" 
              type="number" 
              min="0" 
              value={form.total_amount} 
              onChange={e => setForm(p => ({ ...p, total_amount: e.target.value }))} 
              placeholder="0.00" 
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
