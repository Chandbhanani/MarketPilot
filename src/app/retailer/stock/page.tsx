'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Plus, Search, AlertTriangle, Pencil, Save, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import StatCard from '@/components/ui/StatCard';
import Link from 'next/link';

export default function RetailerStockPage() {
  const router = useRouter();
  const [stock, setStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ product_name: '', qty: '', unit: 'PCS', reorder_level: '10' });
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUserId(session.id);
    loadStock(session.id);
  }, [router]);

  const loadStock = async (rid: string) => {
    const { data } = await supabase.from('retailer_stock').select('*').eq('retailer_id', rid).order('product_name', { ascending: true });
    setStock(data || []);
    setLoading(false);
  };

  const saveEdit = async (id: string) => {
    await supabase.from('retailer_stock').update({ qty: parseFloat(editQty), last_updated: new Date().toISOString() }).eq('id', id);
    setEditId(null);
    loadStock(userId);
  };

  const addItem = async () => {
    if (!newItem.product_name || !newItem.qty) return;
    await supabase.from('retailer_stock').insert({
      id: 'RST-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      retailer_id: userId,
      product_name: newItem.product_name,
      qty: parseFloat(newItem.qty),
      unit: newItem.unit,
      reorder_level: parseFloat(newItem.reorder_level),
    });
    setShowAdd(false);
    setNewItem({ product_name: '', qty: '', unit: 'PCS', reorder_level: '10' });
    loadStock(userId);
  };

  const filtered = stock.filter(s => !search || s.product_name.toLowerCase().includes(search.toLowerCase()));
  const lowStock = stock.filter(s => s.qty <= s.reorder_level);
  const totalItems = stock.length;

  const inputStyle = { padding: '7px 10px', fontSize: '0.8125rem', border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none' };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Stock</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Track your current inventory levels and reorder points</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-lg)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' }}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Total Products" value={loading ? '…' : totalItems} icon={<Package size={20} style={{ color: 'var(--color-info)' }} />} />
        <StatCard title="Low Stock" value={loading ? '…' : lowStock.length} icon={<AlertTriangle size={20} style={{ color: lowStock.length > 0 ? 'var(--color-error)' : 'var(--color-success)' }} />} sub={lowStock.length > 0 ? 'Needs reorder' : 'All good!'} />
        <StatCard title="Well Stocked" value={loading ? '…' : stock.length - lowStock.length} icon={<Package size={20} style={{ color: 'var(--color-success)' }} />} sub="Above reorder level" />
      </div>

      {/* Add Item Form */}
      {showAdd && (
        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: '0.9375rem', marginBottom: 'var(--space-4)' }}>Add Stock Item</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 'var(--space-3)', alignItems: 'flex-end' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Product Name *</label>
              <input value={newItem.product_name} onChange={e => setNewItem(p => ({ ...p, product_name: e.target.value }))} placeholder="e.g. Parle-G Biscuits" style={{ ...inputStyle, width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Quantity *</label>
              <input type="number" value={newItem.qty} onChange={e => setNewItem(p => ({ ...p, qty: e.target.value }))} placeholder="0" style={{ ...inputStyle, width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Unit</label>
              <select value={newItem.unit} onChange={e => setNewItem(p => ({ ...p, unit: e.target.value }))} style={{ ...inputStyle, width: '100%', cursor: 'pointer' }}>
                {['PCS', 'BOX', 'BAG', 'PKT', 'KG', 'LTR', 'PACK', 'CASE'].map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Reorder Level</label>
              <input type="number" value={newItem.reorder_level} onChange={e => setNewItem(p => ({ ...p, reorder_level: e.target.value }))} style={{ ...inputStyle, width: '100%' }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={addItem} className="gradient-bg" style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: '0.8125rem' }}>Save</button>
              <button onClick={() => setShowAdd(false)} style={{ padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'transparent', cursor: 'pointer' }}><X size={15} /></button>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ position: 'relative', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')} onBlur={e => (e.target.style.borderColor = 'var(--border-default)')} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {['Product', 'Current Stock', 'Unit', 'Reorder Level', 'Status', 'Last Updated', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
                  <Package size={32} style={{ color: 'var(--text-tertiary)', opacity: 0.3, marginBottom: 12 }} />
                  <p style={{ color: 'var(--text-tertiary)', marginBottom: 12 }}>No stock items yet. Add products to track your inventory.</p>
                </td></tr>
              ) : filtered.map(item => {
                const isLow = item.qty <= item.reorder_level;
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{item.product_name}</td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                      {editId === item.id ? (
                        <input type="number" value={editQty} onChange={e => setEditQty(e.target.value)} autoFocus
                          style={{ width: 80, padding: '4px 8px', fontSize: '0.8125rem', border: '1.5px solid var(--border-focus)', borderRadius: 'var(--radius-sm)', outline: 'none', color: 'var(--text-primary)' }} />
                      ) : (
                        <span style={{ fontWeight: 700, color: isLow ? 'var(--color-error)' : 'var(--text-primary)' }}>{item.qty}</span>
                      )}
                    </td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{item.unit}</td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)' }}>{item.reorder_level}</td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, background: isLow ? 'var(--color-error-bg)' : 'var(--color-success-bg)', color: isLow ? 'var(--color-error)' : 'var(--color-success)' }}>
                        {isLow ? '⚠ Low Stock' : '✓ In Stock'}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>{new Date(item.last_updated).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                    <td style={{ padding: 'var(--space-3) var(--space-2)' }}>
                      {editId === item.id ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => saveEdit(item.id)} style={{ padding: '4px 10px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'var(--color-success)', color: '#fff', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>Save</button>
                          <button onClick={() => setEditId(null)} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', background: 'transparent', cursor: 'pointer' }}><X size={13} /></button>
                        </div>
                      ) : (
                        <button onClick={() => { setEditId(item.id); setEditQty(String(item.qty)); }} style={{ padding: 4, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}>
                          <Pencil size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {lowStock.length > 0 && (
          <div style={{ padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', background: 'rgba(220,38,38,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--color-error)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={14} /> {lowStock.length} item{lowStock.length > 1 ? 's' : ''} below reorder level
            </span>
            <Link href="/retailer/orders/new" style={{ fontSize: '0.8125rem', color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>Reorder Now →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
