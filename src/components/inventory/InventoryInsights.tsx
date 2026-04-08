'use client';

import { AlertTriangle, TrendingDown, TrendingUp, Package, Clock } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { products, formatCurrency } from '@/lib/data/inventory-data';

export default function InventoryInsights() {
  const lowStock = products.filter((p) => p.status === 'low-stock').sort((a, b) => a.currentStock - b.currentStock);
  const outOfStock = products.filter((p) => p.status === 'out-of-stock');

  // Expiring soon (within 30 days of Mar 13, 2026)
  const expiringSoon = products.filter((p) => {
    const expiry = new Date(p.expiryDate);
    const now = new Date('2026-03-13');
    const diff = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  });

  // High demand (top selling by estimated velocity: high stock items from known brands)
  const highDemand = products
    .filter((p) => p.status === 'in-stock')
    .sort((a, b) => (b.sellingPrice * b.currentStock) - (a.sellingPrice * a.currentStock))
    .slice(0, 5);

  // Slow-moving: in-stock but very high stock relative to min
  const slowMoving = products
    .filter((p) => p.status === 'in-stock' && p.currentStock > p.minStock * 2)
    .sort((a, b) => (b.currentStock / b.minStock) - (a.currentStock / a.minStock))
    .slice(0, 5);

  const Section = ({ title, icon, children, count }: { title: string; icon: React.ReactNode; children: React.ReactNode; count: number }) => (
    <div className="card" style={{ padding: 'var(--space-5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          {icon}
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>{title}</h3>
        </div>
        <Badge variant="neutral">{count} items</Badge>
      </div>
      {children}
    </div>
  );

  const ProductRow = ({ product, rightContent }: { product: typeof products[0]; rightContent: React.ReactNode }) => (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'var(--space-3)', borderRadius: 'var(--radius-md)',
        background: 'var(--bg-primary)', transition: 'background var(--duration-fast)',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-primary)')}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.8125rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </div>
        <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 1 }}>
          {product.sku} · {product.category}
        </div>
      </div>
      <div style={{ flexShrink: 0, marginLeft: 'var(--space-4)' }}>
        {rightContent}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-5)' }}>

      {/* Low Stock */}
      <Section title="Low Stock Items" icon={<AlertTriangle size={16} style={{ color: 'var(--color-warning)' }} />} count={lowStock.length}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {lowStock.slice(0, 6).map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              rightContent={
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-warning)' }}>
                    {p.currentStock}<span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}> / {p.minStock}</span>
                  </div>
                  <div style={{ width: 60, height: 3, borderRadius: 'var(--radius-full)', background: 'var(--border-default)', marginTop: 4 }}>
                    <div style={{ height: '100%', borderRadius: 'var(--radius-full)', width: `${(p.currentStock / p.minStock) * 100}%`, background: 'var(--color-warning)' }} />
                  </div>
                </div>
              }
            />
          ))}
        </div>
      </Section>

      {/* Out of Stock */}
      <Section title="Out of Stock" icon={<Package size={16} style={{ color: 'var(--color-error)' }} />} count={outOfStock.length}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {outOfStock.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
              No items out of stock 🎉
            </div>
          ) : (
            outOfStock.map((p) => (
              <ProductRow
                key={p.id}
                product={p}
                rightContent={
                  <Badge variant="error" dot>Out of Stock</Badge>
                }
              />
            ))
          )}
        </div>
      </Section>

      {/* Expiring Soon */}
      <Section title="Expiring Soon" icon={<Clock size={16} style={{ color: 'var(--color-error)' }} />} count={expiringSoon.length}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {expiringSoon.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
              No items expiring soon
            </div>
          ) : (
            expiringSoon.map((p) => {
              const days = Math.ceil((new Date(p.expiryDate).getTime() - new Date('2026-03-13').getTime()) / (1000 * 60 * 60 * 24));
              return (
                <ProductRow
                  key={p.id}
                  product={p}
                  rightContent={
                    <Badge variant={days <= 7 ? 'error' : 'warning'} dot>
                      {days}d left
                    </Badge>
                  }
                />
              );
            })
          )}
        </div>
      </Section>

      {/* High Value Stock */}
      <Section title="High Value Stock" icon={<TrendingUp size={16} style={{ color: 'var(--color-success)' }} />} count={highDemand.length}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {highDemand.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              rightContent={
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                    {formatCurrency(p.sellingPrice * p.currentStock)}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>
                    {p.currentStock} units
                  </div>
                </div>
              }
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
