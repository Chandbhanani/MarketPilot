'use client';

import { useState } from 'react';
import { X, Save, Package } from 'lucide-react';
import { categories, suppliers, type Product } from '@/lib/data/inventory-data';

interface ProductFormProps {
  product?: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Product>) => void;
}

export default function ProductForm({ product, isOpen, onClose, onSave }: ProductFormProps) {
  const isEdit = !!product;

  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    barcode: product?.barcode || '',
    category: product?.category || '',
    supplier: product?.supplier || '',
    purchasePrice: product?.purchasePrice || 0,
    sellingPrice: product?.sellingPrice || 0,
    batchNumber: product?.batchNumber || '',
    expiryDate: product?.expiryDate || '',
    currentStock: product?.currentStock || 0,
    minStock: product?.minStock || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.category) errs.category = 'Select a category';
    if (!form.supplier) errs.supplier = 'Select a supplier';
    if (form.purchasePrice <= 0) errs.purchasePrice = 'Must be greater than 0';
    if (form.sellingPrice <= 0) errs.sellingPrice = 'Must be greater than 0';
    if (form.sellingPrice <= form.purchasePrice) errs.sellingPrice = 'Must be greater than purchase price';
    if (form.minStock < 0) errs.minStock = 'Cannot be negative';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(form);
      onClose();
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const inputStyle = (hasError: boolean) => ({
    width: '100%',
    padding: '8px 12px',
    fontSize: '0.8125rem',
    border: `1px solid ${hasError ? 'var(--color-error)' : 'var(--border-default)'}`,
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-surface)',
    outline: 'none',
    transition: 'border-color var(--duration-fast)',
  });

  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 500 as const,
    color: 'var(--text-primary)',
    marginBottom: 4,
  };

  const errorStyle = {
    fontSize: '0.6875rem',
    color: 'var(--color-error)',
    marginTop: 3,
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="animate-fade-in" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} />

      {/* Modal */}
      <div
        className="animate-scale-in"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 640,
          maxHeight: '85vh',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: 'var(--space-5) var(--space-6)',
          borderBottom: '1px solid var(--border-default)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--color-info-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={18} style={{ color: 'var(--color-info)' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{isEdit ? 'Update product details' : 'Fill in product information'}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ padding: 6, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

            {/* Section: Basic Info */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-4)' }}>
                Basic Information
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-4)' }}>
                <div>
                  <label style={labelStyle}>Product Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="e.g. Tata Salt (1kg)"
                    style={inputStyle(!!errors.name)}
                  />
                  {errors.name && <div style={errorStyle}>{errors.name}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <div>
                    <label style={labelStyle}>SKU *</label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => handleChange('sku', e.target.value)}
                      placeholder="e.g. SKU-TS1K"
                      style={inputStyle(!!errors.sku)}
                    />
                    {errors.sku && <div style={errorStyle}>{errors.sku}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Barcode</label>
                    <input
                      type="text"
                      value={form.barcode}
                      onChange={(e) => handleChange('barcode', e.target.value)}
                      placeholder="e.g. 8901234567890"
                      style={inputStyle(false)}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <div>
                    <label style={labelStyle}>Category *</label>
                    <select
                      value={form.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      style={{ ...inputStyle(!!errors.category), cursor: 'pointer', appearance: 'auto' as const }}
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.category && <div style={errorStyle}>{errors.category}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Supplier *</label>
                    <select
                      value={form.supplier}
                      onChange={(e) => handleChange('supplier', e.target.value)}
                      style={{ ...inputStyle(!!errors.supplier), cursor: 'pointer', appearance: 'auto' as const }}
                    >
                      <option value="">Select supplier</option>
                      {suppliers.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.supplier && <div style={errorStyle}>{errors.supplier}</div>}
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: 'var(--border-default)' }} />

            {/* Section: Pricing */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-4)' }}>
                Pricing
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                <div>
                  <label style={labelStyle}>Purchase Price (₹) *</label>
                  <input
                    type="number"
                    value={form.purchasePrice || ''}
                    onChange={(e) => handleChange('purchasePrice', Number(e.target.value))}
                    placeholder="0"
                    style={inputStyle(!!errors.purchasePrice)}
                  />
                  {errors.purchasePrice && <div style={errorStyle}>{errors.purchasePrice}</div>}
                </div>
                <div>
                  <label style={labelStyle}>Selling Price (₹) *</label>
                  <input
                    type="number"
                    value={form.sellingPrice || ''}
                    onChange={(e) => handleChange('sellingPrice', Number(e.target.value))}
                    placeholder="0"
                    style={inputStyle(!!errors.sellingPrice)}
                  />
                  {errors.sellingPrice && <div style={errorStyle}>{errors.sellingPrice}</div>}
                </div>
              </div>
              {form.purchasePrice > 0 && form.sellingPrice > form.purchasePrice && (
                <div style={{ marginTop: 'var(--space-3)', padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-success-bg)', fontSize: '0.75rem', color: 'var(--color-success-text)' }}>
                  Margin: ₹{form.sellingPrice - form.purchasePrice} ({((form.sellingPrice - form.purchasePrice) / form.purchasePrice * 100).toFixed(1)}%)
                </div>
              )}
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: 'var(--border-default)' }} />

            {/* Section: Stock & Expiry */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-4)' }}>
                Stock & Batch
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)' }}>
                <div>
                  <label style={labelStyle}>Current Stock</label>
                  <input
                    type="number"
                    value={form.currentStock || ''}
                    onChange={(e) => handleChange('currentStock', Number(e.target.value))}
                    placeholder="0"
                    style={inputStyle(false)}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Min. Stock Level</label>
                  <input
                    type="number"
                    value={form.minStock || ''}
                    onChange={(e) => handleChange('minStock', Number(e.target.value))}
                    placeholder="0"
                    style={inputStyle(!!errors.minStock)}
                  />
                  {errors.minStock && <div style={errorStyle}>{errors.minStock}</div>}
                </div>
                <div>
                  <label style={labelStyle}>Batch Number</label>
                  <input
                    type="text"
                    value={form.batchNumber}
                    onChange={(e) => handleChange('batchNumber', e.target.value)}
                    placeholder="e.g. BN-2026-001"
                    style={inputStyle(false)}
                  />
                </div>
              </div>
              <div style={{ marginTop: 'var(--space-4)' }}>
                <label style={labelStyle}>Expiry Date</label>
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => handleChange('expiryDate', e.target.value)}
                  style={{ ...inputStyle(false), maxWidth: 200, cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-3)',
          padding: 'var(--space-4) var(--space-6)',
          borderTop: '1px solid var(--border-default)',
          flexShrink: 0,
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 500,
              borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)',
              background: 'var(--bg-surface)', color: 'var(--text-primary)', cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="gradient-bg"
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px',
              fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)',
              border: 'none', color: '#fff', cursor: 'pointer',
            }}
          >
            <Save size={15} /> {isEdit ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
