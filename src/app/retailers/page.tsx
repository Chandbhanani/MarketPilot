'use client';

import { useState, useMemo } from 'react';
import {
  Search, Plus, Users, UserCheck, UserX, Ban,
  IndianRupee, ChevronUp, ChevronDown, ChevronsUpDown,
  ChevronLeft, ChevronRight, MoreHorizontal, Eye, Edit,
  Trash2, Filter, Phone, MapPin, ArrowUpRight,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import {
  retailers, retailerInsights, formatCurrency, formatDate,
  type Retailer,
} from '@/lib/data/retailer-data';

const PAGE_SIZE = 10;
type SortKey = 'businessName' | 'city' | 'totalPurchases' | 'outstandingBalance' | 'lastOrderDate';
type SortDir = 'asc' | 'desc';

const paymentBadge = (b: Retailer['paymentBehavior']) => {
  const m = { excellent: 'success', good: 'info', average: 'warning', poor: 'error' } as const;
  return <Badge variant={m[b]} dot>{b.charAt(0).toUpperCase() + b.slice(1)}</Badge>;
};

const statusBadge = (s: Retailer['status']) => {
  const m = { active: 'success', inactive: 'neutral', blocked: 'error' } as const;
  return <Badge variant={m[s]} dot>{s.charAt(0).toUpperCase() + s.slice(1)}</Badge>;
};

export default function RetailersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('businessName');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  const cities = useMemo(() => [...new Set(retailers.map((r) => r.city))].sort(), []);

  const filtered = useMemo(() => {
    let data = [...retailers];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (r) => r.businessName.toLowerCase().includes(q) || r.ownerName.toLowerCase().includes(q) ||
               r.phone.includes(q) || r.city.toLowerCase().includes(q) || r.gstNumber.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') data = data.filter((r) => r.status === statusFilter);
    if (cityFilter !== 'all') data = data.filter((r) => r.city === cityFilter);
    data.sort((a, b) => {
      const aV = a[sortKey]; const bV = b[sortKey];
      const cmp = typeof aV === 'number' ? (aV as number) - (bV as number) : String(aV).localeCompare(String(bV));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return data;
  }, [search, statusFilter, cityFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronsUpDown size={13} style={{ color: 'var(--text-tertiary)' }} />;
    return sortDir === 'asc' ? <ChevronUp size={13} style={{ color: 'var(--color-primary)' }} /> : <ChevronDown size={13} style={{ color: 'var(--color-primary)' }} />;
  };

  const creditPct = (r: Retailer) => Math.round((r.outstandingBalance / r.creditLimit) * 100);

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Retailers</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Manage your retailer network and relationships</p>
        </div>
        <button className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer' }}>
          <Plus size={15} /> Add Retailer
        </button>
      </div>

      {/* Insight Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { icon: <Users size={16} style={{ color: 'var(--color-info)' }} />, label: 'Total Retailers', value: String(retailerInsights.totalRetailers), bg: 'var(--color-info-bg)' },
          { icon: <UserCheck size={16} style={{ color: 'var(--color-success)' }} />, label: 'Active', value: String(retailerInsights.activeCount), bg: 'var(--color-success-bg)' },
          { icon: <IndianRupee size={16} style={{ color: 'var(--color-warning)' }} />, label: 'Total Outstanding', value: formatCurrency(retailerInsights.totalOutstanding), bg: 'var(--color-warning-bg)' },
          { icon: <ArrowUpRight size={16} style={{ color: '#7c3aed' }} />, label: 'Avg Order Value', value: formatCurrency(retailerInsights.avgOrderValue), bg: '#f5f3ff' },
        ].map((item) => (
          <div key={item.label} className="card" style={{ padding: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 1 }}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 'var(--space-4) var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, phone, city, GST..."
              style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Filter size={14} style={{ color: 'var(--text-tertiary)' }} />
            <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(1); }}
              style={{ padding: '7px 28px 7px 10px', fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', cursor: 'pointer', outline: 'none', appearance: 'auto' as const }}>
              <option value="all">All Cities</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ padding: '7px 28px 7px 10px', fontSize: '0.8125rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', cursor: 'pointer', outline: 'none', appearance: 'auto' as const }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
          <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            {filtered.length} retailer{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                {([
                  { key: 'businessName' as SortKey, label: 'Retailer' },
                  { key: 'city' as SortKey, label: 'Location' },
                  { key: 'totalPurchases' as SortKey, label: 'Total Purchases' },
                  { key: 'outstandingBalance' as SortKey, label: 'Outstanding' },
                  { key: 'lastOrderDate' as SortKey, label: 'Last Order' },
                ]).map((col) => (
                  <th key={col.key} onClick={() => handleSort(col.key)}
                    style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{col.label} <SortIcon col={col.key} /></span>
                  </th>
                ))}
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payment</th>
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: 90 }}>Status</th>
                <th style={{ width: 48, padding: 'var(--space-3) var(--space-2)' }} />
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>No retailers found.</td></tr>
              ) : paginated.map((r) => (
                <tr key={r.id}
                  style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)', cursor: 'pointer' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                  {/* Retailer */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', flexShrink: 0 }}>
                        {r.businessName.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{r.businessName}</div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
                          {r.ownerName} · <Phone size={10} /> {r.phone}
                        </div>
                      </div>
                    </div>
                  </td>
                  {/* Location */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      <MapPin size={13} /> {r.city}
                    </div>
                  </td>
                  {/* Purchases */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 500 }}>
                    {formatCurrency(r.totalPurchases)}
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', fontWeight: 400 }}>{r.totalOrders} orders</div>
                  </td>
                  {/* Outstanding */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <div style={{ fontWeight: 500, color: creditPct(r) > 80 ? 'var(--color-error)' : creditPct(r) > 50 ? 'var(--color-warning)' : 'var(--text-primary)' }}>
                      {formatCurrency(r.outstandingBalance)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <div style={{ flex: 1, height: 3, borderRadius: 'var(--radius-full)', background: 'var(--border-default)', maxWidth: 60 }}>
                        <div style={{
                          height: '100%', borderRadius: 'var(--radius-full)', width: `${Math.min(creditPct(r), 100)}%`,
                          background: creditPct(r) > 80 ? 'var(--color-error)' : creditPct(r) > 50 ? 'var(--color-warning)' : 'var(--color-success)',
                        }} />
                      </div>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>{creditPct(r)}%</span>
                    </div>
                  </td>
                  {/* Last Order */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {formatDate(r.lastOrderDate)}
                  </td>
                  {/* Payment */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{paymentBadge(r.paymentBehavior)}</td>
                  {/* Status */}
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{statusBadge(r.status)}</td>
                  {/* Actions */}
                  <td style={{ padding: 'var(--space-3) var(--space-2)', position: 'relative' }}>
                    <button onClick={(e) => { e.stopPropagation(); setActionMenu(actionMenu === r.id ? null : r.id); }}
                      style={{ padding: 4, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}>
                      <MoreHorizontal size={16} />
                    </button>
                    {actionMenu === r.id && (
                      <>
                        <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setActionMenu(null)} />
                        <div className="animate-slide-down" style={{ position: 'absolute', right: 'var(--space-2)', top: '100%', marginTop: 4, width: 160, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden' }}>
                          {[
                            { icon: <Eye size={14} />, label: 'View Profile', color: 'var(--text-secondary)' },
                            { icon: <Edit size={14} />, label: 'Edit', color: 'var(--text-secondary)' },
                            { icon: <Trash2 size={14} />, label: 'Remove', color: 'var(--color-error)' },
                          ].map((a) => (
                            <button key={a.label} onClick={() => setActionMenu(null)}
                              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', fontSize: '0.8125rem', color: a.color, background: 'transparent', border: 'none', cursor: 'pointer', transition: 'background var(--duration-fast)' }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                              {a.icon} {a.label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, color: 'var(--text-secondary)' }}><ChevronLeft size={15} /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={p === page ? 'gradient-bg' : ''} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer', color: p === page ? '#fff' : 'var(--text-secondary)', background: p === page ? undefined : 'transparent' }}>{p}</button>
              ))}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, color: 'var(--text-secondary)' }}><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
