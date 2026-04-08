'use client';

import { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle } from 'lucide-react';

interface BulkUploadProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BulkUpload({ isOpen, onClose }: BulkUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'previewing' | 'done'>('idle');

  if (!isOpen) return null;

  const handleFile = (f: File) => {
    const valid = f.name.endsWith('.csv') || f.name.endsWith('.xlsx') || f.name.endsWith('.xls');
    if (valid) {
      setFile(f);
      setUploadStatus('previewing');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = () => {
    setUploadStatus('done');
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="animate-fade-in" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} />

      <div
        className="animate-scale-in"
        style={{
          position: 'relative', width: '100%', maxWidth: 520,
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)', overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: 'var(--space-5) var(--space-6)',
          borderBottom: '1px solid var(--border-default)',
        }}>
          <div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Bulk Upload Products</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>Upload a CSV or Excel file</div>
          </div>
          <button onClick={onClose} style={{ padding: 6, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 'var(--space-6)' }}>
          {uploadStatus === 'idle' && (
            <>
              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${dragOver ? 'var(--color-primary)' : 'var(--border-default)'}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-10) var(--space-6)',
                  textAlign: 'center',
                  background: dragOver ? 'var(--color-error-bg)' : 'var(--bg-primary)',
                  transition: 'all var(--duration-fast)',
                  cursor: 'pointer',
                }}
                onClick={() => document.getElementById('bulk-file-input')?.click()}
              >
                <Upload size={32} style={{ color: 'var(--text-tertiary)', margin: '0 auto var(--space-3)' }} />
                <div style={{ fontSize: '0.875rem', fontWeight: 500, marginBottom: 4 }}>
                  Drop your file here or click to browse
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  Supports .csv, .xlsx, .xls files
                </div>
                <input
                  id="bulk-file-input"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  style={{ display: 'none' }}
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
              </div>

              {/* Template download */}
              <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', background: 'var(--color-info-bg)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <FileSpreadsheet size={16} style={{ color: 'var(--color-info)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-info-text)' }}>Need a template?</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--color-info-text)', opacity: 0.8 }}>Download our CSV template with all required columns</div>
                </div>
                <button style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-info)', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                  Download
                </button>
              </div>
            </>
          )}

          {uploadStatus === 'previewing' && file && (
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                padding: 'var(--space-4)', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-primary)', marginBottom: 'var(--space-5)',
              }}>
                <FileSpreadsheet size={20} style={{ color: 'var(--color-success)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{file.name}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <button onClick={() => { setFile(null); setUploadStatus('idle'); }} style={{ padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}>
                  <X size={16} />
                </button>
              </div>

              {/* Mock preview table */}
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-3)' }}>
                Preview (first 3 rows)
              </div>
              <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                <table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-primary)' }}>
                      {['Name', 'SKU', 'Category', 'Price', 'Stock'].map((h) => (
                        <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-default)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Himalaya Shampoo 200ml', 'SKU-HS200', 'Personal Care', '₹195', '50'],
                      ['MDH Chaat Masala 100g', 'SKU-MC100', 'Grocery', '₹55', '120'],
                      ['Tropicana Juice 1L', 'SKU-TJ1L', 'Beverages', '₹99', '35'],
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: i < 2 ? '1px solid var(--border-default)' : 'none' }}>
                        {row.map((cell, j) => (
                          <td key={j} style={{ padding: '8px 12px', color: 'var(--text-primary)' }}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                <button onClick={() => { setFile(null); setUploadStatus('idle'); }} style={{ padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button onClick={handleUpload} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer' }}>
                  <Upload size={15} /> Upload Products
                </button>
              </div>
            </div>
          )}

          {uploadStatus === 'done' && (
            <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
              <CheckCircle size={48} style={{ color: 'var(--color-success)', margin: '0 auto var(--space-4)' }} />
              <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>Upload Successful!</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)' }}>
                3 products have been added to your inventory.
              </div>
              <button onClick={onClose} className="gradient-bg" style={{ padding: '8px 24px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer' }}>
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
