'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Package, IndianRupee, 
  AlertCircle, Layers, 
  Loader2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FormLayout from '@/components/ui/FormLayout';
import { Input, Select, FormSection, FormGrid } from '@/components/ui/FormField';
import { categories, suppliers, type Product } from '@/lib/data/inventory-data';

export default function EditProduct() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    category: '',
    supplier: '',
    purchasePrice: '',
    sellingPrice: '',
    batchNumber: '',
    expiryDate: '',
    currentStock: '0',
    minStock: '0',
  });

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('sku', id) // Using SKU as ID for now based on common patterns in this mock app
          .single();

        if (error) throw error;
        if (data) {
          setForm({
            name: data.name || '',
            sku: data.sku || '',
            barcode: data.barcode || '',
            category: data.category || '',
            supplier: data.supplier || '',
            purchasePrice: String(data.purchasePrice || ''),
            sellingPrice: String(data.sellingPrice || ''),
            batchNumber: data.batchNumber || '',
            expiryDate: data.expiryDate || '',
            currentStock: String(data.currentStock || '0'),
            minStock: String(data.minStock || '0'),
          });
        }
      } catch (err) {
        console.error('Failed to fetch product:', err);
        // Fallback or error state
        setFormError('Product not found or failed to load.');
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  const handleUpdate = async () => {
    if (!form.name || !form.sku || !form.category || !form.supplier) {
      setFormError('Name, SKU, Category and Supplier are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const { error } = await supabase
        .from('products')
        .update({
          ...form,
          purchasePrice: parseFloat(form.purchasePrice) || 0,
          sellingPrice: parseFloat(form.sellingPrice) || 0,
          currentStock: parseInt(form.currentStock) || 0,
          minStock: parseInt(form.minStock) || 0,
        })
        .eq('sku', id);

      if (error) throw error;
      
      router.push('/inventory');
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 className="animate-spin" size={40} color="var(--color-primary)" />
      </div>
    );
  }

  return (
    <FormLayout
      title={`Edit Product: ${form.name}`}
      subtitle="Update existing inventory item details"
      onSave={handleUpdate}
      saving={saving}
      saveLabel="Save Changes"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <FormSection 
          title="Basic Details" 
          description="Identify your product in the catalog"
          icon={<Package size={20} />}
        >
          <Input 
            label="Product Name" 
            value={form.name} 
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
          />
          <FormGrid>
            <Input 
              label="SKU Code" 
              value={form.sku} 
              disabled // SKU usually shouldn't change
              onChange={e => setForm(p => ({ ...p, sku: e.target.value }))} 
            />
            <Input 
              label="Barcode / EAN" 
              value={form.barcode} 
              onChange={e => setForm(p => ({ ...p, barcode: e.target.value }))} 
            />
          </FormGrid>
          <FormGrid>
            <Select 
              label="Category" 
              value={form.category} 
              onChange={e => setForm(p => ({ ...p, category: e.target.value }))} 
              options={categories.map(c => ({ value: c, label: c }))} 
            />
            <Select 
              label="Supplier" 
              value={form.supplier} 
              onChange={e => setForm(p => ({ ...p, supplier: e.target.value }))} 
              options={suppliers.map(s => ({ value: s, label: s }))} 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Pricing & Margin" 
          description="Define your buying and selling rates"
          icon={<IndianRupee size={20} />}
        >
          <FormGrid>
            <Input 
              label="Purchase Price (₹)" 
              type="number" 
              value={form.purchasePrice} 
              onChange={e => setForm(p => ({ ...p, purchasePrice: e.target.value }))} 
            />
            <Input 
              label="Selling Price (₹)" 
              type="number" 
              value={form.sellingPrice} 
              onChange={e => setForm(p => ({ ...p, sellingPrice: e.target.value }))} 
            />
          </FormGrid>
        </FormSection>

        <FormSection 
          title="Stock Control" 
          description="Manage inventory levels and batch info"
          icon={<Layers size={20} />}
        >
          <FormGrid>
            <Input 
              label="Current Stock" 
              type="number" 
              value={form.currentStock} 
              onChange={e => setForm(p => ({ ...p, currentStock: e.target.value }))} 
            />
            <Input 
              label="Reorder Level (Min)" 
              type="number" 
              value={form.minStock} 
              onChange={e => setForm(p => ({ ...p, minStock: e.target.value }))} 
            />
          </FormGrid>
          <FormGrid>
            <Input 
              label="Batch Number" 
              value={form.batchNumber} 
              onChange={e => setForm(p => ({ ...p, batchNumber: e.target.value }))} 
            />
            <Input 
              label="Expiry Date" 
              type="date" 
              value={form.expiryDate} 
              onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value }))} 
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
