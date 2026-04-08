'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Upload,
  Filter,
  Package,
  AlertTriangle,
  XCircle,
  CheckCircle,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  IndianRupee,
  BarChart3,
  LayoutGrid,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import BulkUpload from '@/components/inventory/BulkUpload';
import InventoryInsights from '@/components/inventory/InventoryInsights';
import {
  products,
  categories,
  inventoryInsights,
  formatCurrency,
  type Product,
} from '@/lib/data/inventory-data';

const PAGE_SIZE = 10;

type SortKey = 'name' | 'sku' | 'category' | 'sellingPrice' | 'currentStock' | 'expiryDate';
type SortDir = 'asc' | 'desc';
type TabView = 'products' | 'insights';

import { useRouter } from 'next/navigation';

export default function InventoryPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<TabView>('products');
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  // Filter & sort
  const filtered = useMemo(() => {
    let data = [...products];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.supplier.toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== 'all') {
      data = data.filter((p) => p.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      data = data.filter((p) => p.status === statusFilter);
    }

    data.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      const cmp = typeof aVal === 'number'
        ? (aVal as number) - (bVal as number)
        : String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return data;
  }, [search, categoryFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />;
    return sortDir === 'asc'
      ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} />
      : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />;
  };

  const statusBadge = (status: Product['status']) => {
    const map = {
      'in-stock': { variant: 'success' as const, label: 'In Stock' },
      'low-stock': { variant: 'warning' as const, label: 'Low Stock' },
      'out-of-stock': { variant: 'error' as const, label: 'Out of Stock' },
    };
    const s = map[status];
    return <Badge variant={s.variant} dot>{s.label}</Badge>;
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Inventory</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
            Manage your product catalog and stock levels
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            onClick={() => setShowBulkUpload(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
              fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)', background: 'var(--bg-surface)',
              color: 'var(--text-primary)', cursor: 'pointer', transition: 'all var(--duration-fast)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-surface)')}
          >
            <Upload size={15} /> Bulk Upload
          </button>
          <button
            onClick={() => router.push('/inventory/new')}
            className="gradient-bg"
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)',
              border: 'none', color: '#fff', cursor: 'pointer', transition: 'opacity var(--duration-fast)',
              boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)'
            }}
          >
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* ── Insight Summary Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { icon: <Package size={16} style={{ color: 'var(--color-info)' }} />, label: 'Total Products', value: String(products.length), bg: 'var(--color-info-bg)' },
          { icon: <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />, label: 'In Stock', value: String(inventoryInsights.inStockCount), bg: 'var(--color-success-bg)' },
          { icon: <AlertTriangle size={16} style={{ color: 'var(--color-warning)' }} />, label: 'Low Stock', value: String(inventoryInsights.lowStockCount), bg: 'var(--color-warning-bg)' },
          { icon: <XCircle size={16} style={{ color: 'var(--color-error)' }} />, label: 'Out of Stock', value: String(inventoryInsights.outOfStockCount), bg: 'var(--color-error-bg)' },
          { icon: <IndianRupee size={16} style={{ color: '#7c3aed' }} />, label: 'Stock Value', value: formatCurrency(inventoryInsights.totalValue), bg: '#f5f3ff' },
        ].map((item) => (
          <div
            key={item.label}
            className="card"
            style={{ padding: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 1 }}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tab Switcher ── */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border-default)' }}>
        {[
          { id: 'products' as TabView, label: 'Product Catalog', icon: <LayoutGrid size={15} /> },
          { id: 'insights' as TabView, label: 'Inventory Insights', icon: <BarChart3 size={15} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: 'var(--space-3) var(--space-5)',
              fontSize: '0.8125rem', fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--text-secondary)',
              background: 'transparent', border: 'none', cursor: 'pointer',
              borderBottom: `2px solid ${activeTab === tab.id ? 'var(--color-primary)' : 'transparent'}`,
              marginBottom: -1, transition: 'all var(--duration-fast)',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ── Insights Tab ── */}
      {activeTab === 'insights' && <InventoryInsights />}

      {/* ── Products Tab ── */}
      {activeTab === 'products' && (
        <>
          {/* Filters & Search */}
          <div className="card" style={{ padding: 'var(--space-4) var(--space-5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              {/* Search */}
              <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 360 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search by name, SKU, barcode, supplier..."
                  style={{
                    width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7,
                    fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-primary)', outline: 'none', transition: 'border-color var(--duration-fast)',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Filter size={14} style={{ color: 'var(--text-tertiary)' }} />
                <select
                  value={categoryFilter}
                  onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                  style={{
                    padding: '7px 28px 7px 10px', fontSize: '0.8125rem',
                    border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)', cursor: 'pointer', outline: 'none', appearance: 'auto' as const,
                  }}
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                style={{
                  padding: '7px 28px 7px 10px', fontSize: '0.8125rem',
                  border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)', cursor: 'pointer', outline: 'none', appearance: 'auto' as const,
                }}
              >
                <option value="all">All Status</option>
                <option value="in-stock">In Stock</option>
                <option value="low-stock">Low Stock</option>
                <option value="out-of-stock">Out of Stock</option>
              </select>

              <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
              </div>
            </div>
          </div>

          {/* Product Table */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                    {[
                      { key: 'name' as SortKey, label: 'Product' },
                      { key: 'sku' as SortKey, label: 'SKU' },
                      { key: 'category' as SortKey, label: 'Category' },
                      { key: 'sellingPrice' as SortKey, label: 'Price' },
                      { key: 'currentStock' as SortKey, label: 'Stock' },
                      { key: 'expiryDate' as SortKey, label: 'Expiry' },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        style={{
                          textAlign: 'left', padding: 'var(--space-3) var(--space-4)',
                          fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)',
                          textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer',
                          userSelect: 'none', whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {col.label} <SortIcon col={col.key} />
                        </span>
                      </th>
                    ))}
                    <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: 100 }}>
                      Status
                    </th>
                    <th style={{ width: 48, padding: 'var(--space-3) var(--space-2)' }} />
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-4)', color: 'var(--text-tertiary)' }}>
                        No products found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((product) => (
                      <tr
                        key={product.id}
                        style={{
                          borderBottom: '1px solid var(--border-default)',
                          transition: 'background var(--duration-fast)',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{product.name}</div>
                          <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 2 }}>{product.supplier}</div>
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          {product.sku}
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                          <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface-hover)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {product.category}
                          </span>
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                          <div style={{ fontWeight: 500 }}>{formatCurrency(product.sellingPrice)}</div>
                          <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>Cost: {formatCurrency(product.purchasePrice)}</div>
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>
                          <span style={{
                            color: product.currentStock === 0 ? 'var(--color-error)' : product.currentStock < product.minStock ? 'var(--color-warning)' : 'var(--text-primary)',
                          }}>
                            {product.currentStock}
                          </span>
                          <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}> / {product.minStock}</span>
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {new Date(product.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                          {statusBadge(product.status)}
                        </td>
                        <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); setActionMenu(actionMenu === product.id ? null : product.id); }}
                            style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', transition: 'all var(--duration-fast)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                          {actionMenu === product.id && (
                            <>
                              <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                              <div
                                className="animate-slide-down"
                                style={{
                                  position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4,
                                  width: 160, background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                                  borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden',
                                }}
                              >
                                {[
                                  { icon: <Eye size={14} />, label: 'View Details', color: 'var(--text-secondary)', action: () => {} },
                                  { icon: <Edit size={14} />, label: 'Edit Product', color: 'var(--text-secondary)', action: () => { router.push(`/inventory/${product.sku}/edit`); } },
                                  { icon: <Trash2 size={14} />, label: 'Delete', color: 'var(--color-error)', action: () => {} },
                                ].map((a) => (
                                  <button
                                    key={a.label}
                                    onClick={() => { setActionMenu(null); a.action(); }}
                                    style={{
                                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                                      padding: '8px 12px', fontSize: '0.8125rem', color: a.color,
                                      background: 'transparent', border: 'none', cursor: 'pointer', transition: 'background var(--duration-fast)',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                  >
                                    {a.icon} {a.label}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)',
                fontSize: '0.75rem', color: 'var(--text-secondary)',
              }}>
                <span>
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, color: 'var(--text-secondary)' }}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={p === page ? 'gradient-bg' : ''}
                      style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer', color: p === page ? '#fff' : 'var(--text-secondary)', background: p === page ? undefined : 'transparent' }}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, color: 'var(--text-secondary)' }}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Modals ── */}
      <BulkUpload
        isOpen={showBulkUpload}
        onClose={() => setShowBulkUpload(false)}
      />
    </div>
  );
}
