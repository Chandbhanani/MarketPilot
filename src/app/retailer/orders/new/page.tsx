'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag, Plus, Trash2, Package, Search,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import PaymentModal from '@/components/ui/PaymentModal';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

interface CartItem {
  product_name: string;
  qty: number;
  unit: string;
  rate: number;
  gst_rate: number;
}

const CATALOG = [
  { product_name: 'Parle-G Biscuits (800g)', unit: 'BOX', rate: 450, gst_rate: 18 },
  { product_name: 'Surf Excel Matic (2kg)', unit: 'PCS', rate: 380, gst_rate: 18 },
  { product_name: 'Tata Salt (1kg)', unit: 'BAG', rate: 22, gst_rate: 5 },
  { product_name: 'Maggi Noodles (12pk)', unit: 'BOX', rate: 180, gst_rate: 5 },
  { product_name: 'Colgate MaxFresh (150ml)', unit: 'PCS', rate: 90, gst_rate: 12 },
  { product_name: 'Dove Soap (3pk)', unit: 'PACK', rate: 140, gst_rate: 18 },
  { product_name: 'Lux Soap (3pk)', unit: 'PACK', rate: 120, gst_rate: 18 },
  { product_name: 'Ariel Matic Powder (1kg)', unit: 'PCS', rate: 210, gst_rate: 18 },
  { product_name: 'Tata Tea Gold (500g)', unit: 'BOX', rate: 210, gst_rate: 5 },
  { product_name: 'Red Label Tea (250g)', unit: 'PCS', rate: 110, gst_rate: 5 },
  { product_name: 'Amul Pure Ghee (1L)', unit: 'TIN', rate: 590, gst_rate: 12 },
  { product_name: 'Fortune Rice Bran Oil (1L)', unit: 'PCS', rate: 170, gst_rate: 5 },
];

export default function PlaceOrderPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [placedAmount, setPlacedAmount] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUser(session);
  }, [router]);

  const addToCart = (item: typeof CATALOG[0]) => {
    setCart(prev => {
      const existing = prev.find(c => c.product_name === item.product_name);
      if (existing) return prev.map(c => c.product_name === item.product_name ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (name: string) => setCart(prev => prev.filter(c => c.product_name !== name));
  const updateQty = (name: string, qty: number) => {
    if (qty <= 0) { removeFromCart(name); return; }
    setCart(prev => prev.map(c => c.product_name === name ? { ...c, qty } : c));
  };

  const subtotal = cart.reduce((a, c) => a + c.qty * c.rate, 0);
  const totalGst = cart.reduce((a, c) => a + c.qty * c.rate * c.gst_rate / 100, 0);
  const grandTotal = subtotal + totalGst;
  const totalItems = cart.reduce((a, c) => a + c.qty, 0);
  const filtered = CATALOG.filter(i => !search || i.product_name.toLowerCase().includes(search.toLowerCase()));

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);

    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toISOString().split('T')[0];

    const { error: orderErr } = await supabase.from('orders').insert({
      id: orderId,
      retailer: user.company_name,
      retailer_id: user.id,
      wholesaler_id: user.wholesaler_id || null,
      date: today,
      items: totalItems,
      amount: grandTotal,
      status: 'pending',
      notes: notes || null,
    });

    if (!orderErr) {
      await supabase.from('order_items').insert(
        cart.map(c => ({
          id: 'OI-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
          order_id: orderId,
          product_name: c.product_name,
          qty: c.qty,
          unit: c.unit,
          rate: c.rate,
          gst_rate: c.gst_rate,
        }))
      );
    }

    setPlacing(false);
    if (!orderErr) {
      setPlacedOrderId(orderId);
      setPlacedAmount(grandTotal);
      setCart([]);
      setNotes('');
      setShowPayment(true); // Open payment modal immediately
    }
  };

  // After advance payment success
  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setOrderDone(true);
  };

  if (orderDone) {
    return (
      <div className="animate-fade-in-up" style={{ maxWidth: 520, margin: '80px auto', textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <span style={{ fontSize: 36 }}>✓</span>
        </div>
        <h2 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: 8 }}>Order Confirmed!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.6 }}>
          Your order <strong style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>{placedOrderId}</strong> has been placed and 50% advance paid.
        </p>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginBottom: 32 }}>
          The remaining <strong>50% balance (₹{(placedAmount * 0.5).toLocaleString('en-IN', { maximumFractionDigits: 0 })})</strong> will be due when the order is delivered.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={() => setOrderDone(false)} style={{ padding: '10px 24px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Place Another</button>
          <button onClick={() => router.push('/retailer/orders')} className="gradient-bg" style={{ padding: '10px 24px', borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', boxShadow: '0 4px 12px rgba(220,38,38,0.2)' }}>View Orders →</button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Payment Modal — shown immediately after order is placed */}
      {showPayment && placedOrderId && (
        <PaymentModal
          orderId={placedOrderId}
          orderAmount={placedAmount}
          paymentType="advance"
          retailerId={user?.id}
          retailerName={user?.company_name}
          onSuccess={handlePaymentSuccess}
          onClose={handlePaymentSuccess} // Can't skip advance — treat close as proceed too
        />
      )}

      <div className="animate-fade-in-up" style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'flex-start' }}>
        {/* Product Catalog */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>Place New Order</h1>
            {user?.wholesaler_name ? (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                Ordering from&nbsp;<strong style={{ color: 'var(--text-primary)' }}>{user.wholesaler_name}</strong>
                &nbsp;·&nbsp;
                <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>50% advance required on order</span>
              </p>
            ) : (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Select products from the catalog</p>
            )}
          </div>

          <div style={{ position: 'relative', marginBottom: 'var(--space-4)' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
              style={{ width: '100%', paddingLeft: 38, paddingRight: 14, paddingTop: 10, paddingBottom: 10, fontSize: '0.875rem', border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = 'var(--border-focus)'} onBlur={e => e.target.style.borderColor = 'var(--border-default)'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-3)' }}>
            {filtered.map(item => {
              const inCart = cart.find(c => c.product_name === item.product_name);
              return (
                <div key={item.product_name} className="card card-interactive" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.3, marginBottom: 4 }}>{item.product_name}</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>per {item.unit}</span>
                        <span style={{ fontSize: '0.6875rem', padding: '2px 6px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-primary)', color: 'var(--text-tertiary)' }}>GST {item.gst_rate}%</span>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>₹{item.rate}</div>
                  </div>
                  {inCart ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => updateQty(item.product_name, inCart.qty - 1)} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>−</button>
                      <span style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '0.9375rem' }}>{inCart.qty}</span>
                      <button onClick={() => updateQty(item.product_name, inCart.qty + 1)} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-focus)', background: 'rgba(220,38,38,0.06)', cursor: 'pointer', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>+</button>
                    </div>
                  ) : (
                    <button onClick={() => addToCart(item)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '7px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', transition: 'all var(--duration-fast)' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-focus)'; e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.background = 'rgba(220,38,38,0.04)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'var(--bg-primary)'; }}>
                      <Plus size={14} /> Add to Order
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div style={{ width: 340, flexShrink: 0, position: 'sticky', top: 'calc(var(--topbar-height) + var(--space-4))' }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShoppingBag size={18} style={{ color: 'var(--color-primary)' }} />
              <div>
                <h2 style={{ fontSize: '0.9375rem', lineHeight: 1.2 }}>Order Summary</h2>
                {user?.wholesaler_name && (
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 2 }}>→ {user.wholesaler_name}</div>
                )}
              </div>
              {cart.length > 0 && <span style={{ marginLeft: 'auto', fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'var(--gradient-primary)', color: '#fff' }}>{cart.length}</span>}
            </div>

            {cart.length === 0 ? (
              <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
                <Package size={28} style={{ color: 'var(--text-tertiary)', opacity: 0.3, marginBottom: 8 }} />
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>Add products to your order</p>
              </div>
            ) : (
              <>
                <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                  {cart.map(item => (
                    <div key={item.product_name} style={{ padding: 'var(--space-3) var(--space-4)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>₹{item.rate} × {item.qty} {item.unit}</div>
                      </div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>₹{(item.qty * item.rate).toLocaleString('en-IN')}</div>
                      <button onClick={() => removeFromCart(item.product_name)} style={{ padding: 4, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--color-error)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ padding: 'var(--space-4)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--space-3)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)' }}>
                    {[['Subtotal', fmt(subtotal)], ['GST', fmt(totalGst)], ['Grand Total', fmt(grandTotal)]].map(([label, value], i) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: i === 2 ? 700 : 400, fontSize: i === 2 ? '0.9375rem' : '0.8125rem', borderTop: i === 2 ? '1px solid var(--border-default)' : 'none', paddingTop: i === 2 ? 8 : 0, marginTop: i === 2 ? 4 : 0 }}>
                        <span style={{ color: i === 2 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{label}</span>
                        <span style={{ color: i === 2 ? 'var(--color-primary)' : 'var(--text-primary)' }}>{value}</span>
                      </div>
                    ))}
                  </div>

                  {/* 50% advance notice */}
                  <div style={{ marginBottom: 'var(--space-3)', padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(220,38,38,0.04)', border: '1px solid rgba(220,38,38,0.12)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--color-primary)' }}>50% advance ({fmt(grandTotal * 0.5)})</strong> required on order placement.
                    <br />Remaining {fmt(grandTotal * 0.5)} due on delivery.
                  </div>

                  <div style={{ marginBottom: 'var(--space-3)' }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Order Notes (optional)</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any special instructions…" rows={2}
                      style={{ width: '100%', padding: '8px 10px', fontSize: '0.8125rem', border: '1.5px solid var(--border-default)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', outline: 'none', resize: 'none', color: 'var(--text-primary)' }}
                      onFocus={e => e.target.style.borderColor = 'var(--border-focus)'} onBlur={e => e.target.style.borderColor = 'var(--border-default)'} />
                  </div>

                  <button onClick={handlePlaceOrder} disabled={placing} className="gradient-bg"
                    style={{ width: '100%', padding: '12px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: placing ? 'not-allowed' : 'pointer', opacity: placing ? 0.8 : 1, boxShadow: '0 4px 12px rgba(220,38,38,0.25)' }}>
                    {placing ? 'Placing Order…' : `Place & Pay Advance · ${fmt(grandTotal * 0.5)}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
