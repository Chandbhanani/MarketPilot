'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, Building2, Calendar, 
  Tag, IndianRupee, Hash,
  AlertCircle, Package, User
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';

export default function NewOrder() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    retailer_name: '',
    retailer_id: '',
    order_date: new Date().toISOString().split('T')[0],
    amount: '',
    status: 'pending' as const,
    items_count: '1',
    priority: 'medium' as const,
  });

  const handleCreate = async () => {
    if (!form.retailer_name || !form.amount) {
      setFormError('Retailer name and amount are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const { error } = await supabase
        .from('orders')
        .insert([{
          ...form,
          amount: parseFloat(form.amount),
          items_count: parseInt(form.items_count),
        }]);

      if (error) throw error;
      router.push('/orders');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create order');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormLayout
      title="Create New Order"
      subtitle="Register a new request from a retailer"
      onSave={handleCreate}
      saving={saving}
      saveLabel="Submit Order"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Customer Details" 
          description="Information about the retailer placing the order"
          icon={<User size={20} />}
        >
          <FormGrid>
            <Input 
              label="Retailer Name" 
              value={form.retailer_name} 
              onChange={e => setForm(p => ({ ...p, retailer_name: e.target.value }))} 
              placeholder="e.g. Reliance Fresh" 
            />
            <Input 
              label="Retailer ID" 
              value={form.retailer_id} 
              onChange={e => setForm(p => ({ ...p, retailer_id: e.target.value }))} 
              placeholder="e.g. RET-001" 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Order Specifications" 
          description="Product quantities and priority level"
          icon={<Package size={20} />}
        >
          <FormGrid>
            <Input 
              label="Number of Items" 
              type="number" 
              min="1" 
              value={form.items_count} 
              onChange={e => setForm(p => ({ ...p, items_count: e.target.value }))} 
            />
            <Select 
              label="Priority Status" 
              value={form.priority} 
              onChange={e => setForm(p => ({ ...p, priority: e.target.value as any }))} 
              options={[
                { value: 'high', label: 'High Priority' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' }
              ]} 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Financials & Timeline" 
          description="Total value and scheduling for the order"
          icon={<IndianRupee size={20} />}
        >
          <FormGrid>
            <Input 
              label="Order Date" 
              type="date" 
              value={form.order_date} 
              onChange={e => setForm(p => ({ ...p, order_date: e.target.value }))} 
            />
            <Input 
              label="Total Amount (₹)" 
              type="number" 
              min="0" 
              value={form.amount} 
              onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} 
              placeholder="0.00" 
            />
          </FormGrid>
          <Select 
            label="Initial Status" 
            value={form.status} 
            onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} 
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'processed', label: 'Processed' },
              { value: 'shipped', label: 'Shipped' }
            ]} 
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
