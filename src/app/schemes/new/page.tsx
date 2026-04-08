'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Tag, Calendar, IndianRupee, 
  Hash, Building2,
  AlertCircle, CheckCircle2, Clock
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, Textarea, FormSection, FormGrid } from '@/components/ui/FormField';

export default function NewScheme() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    type: 'discount',
    description: '',
    validity: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    status: 'active' as const,
  });

  const handleCreate = async () => {
    if (!form.name || !form.description) {
      setFormError('Name and description are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const session = getSession();
      const { error } = await supabase
        .from('schemes')
        .insert([{ ...form, wholesaler_id: session?.id || null }]);

      if (error) throw error;
      router.push('/schemes');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create scheme');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormLayout
      title="Create Marketing Scheme"
      subtitle="Define new discounts or promotions for retailers"
      onSave={handleCreate}
      saving={saving}
      saveLabel="Launch Scheme"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Campaign Basics" 
          description="Core identifying details for the scheme"
          icon={<Tag size={20} />}
        >
          <Input 
            label="Scheme Name" 
            value={form.name} 
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
            placeholder="e.g. Diwali Dhamaka 2026" 
          />
          <FormGrid>
            <Select 
              label="Scheme Type" 
              value={form.type} 
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))} 
              options={[
                { value: 'discount', label: 'Percentage Discount' },
                { value: 'buy-get', label: 'Buy X Get Y' },
                { value: 'cashback', label: 'Cashback Offer' }
              ]} 
            />
            <Select 
              label="Initial Status" 
              value={form.status} 
              onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} 
              options={[
                { value: 'active', label: 'Active' },
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'expired', label: 'Expired' }
              ]} 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Terms & Validity" 
          description="Rules of engagement and timeline"
          icon={<Calendar size={20} />}
        >
          <Textarea 
            label="Description & Rules" 
            value={form.description} 
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))} 
            placeholder="Detail the terms, minimum order value, etc." 
          />
          <Input 
            label="Expiry Date" 
            type="date" 
            value={form.validity} 
            onChange={e => setForm(p => ({ ...p, validity: e.target.value }))} 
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
