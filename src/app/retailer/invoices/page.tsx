'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, CreditCard, CheckCircle2, Clock, Eye, ChevronRight, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import Badge from '@/components/ui/Badge';
import StatCard from '@/components/ui/StatCard';
import PaymentModal from '@/components/ui/PaymentModal';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function RetailerBillsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState<any | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadBills = useCallback(async (retailerId: string) => {
    const { data } = await supabase
      .from('invoices')
      .select('*, order_items(*)')
      .eq('retailer_id', retailerId)
      .eq('sent_to_retailer', true)
      .order('date', { ascending: false });
    setBills(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    setUser(session);
    loadBills(session.id);
  }, [router, loadBills]);

  const unpaid = bills.filter(b => b.status === 'unpaid' || b.status === 'overdue');
  const paid = bills.filter(b => b.status === 'paid');
  const totalDue = unpaid.reduce((a, b) => a + Number(b.amount) * 0.5, 0); // 50% balance
  const totalPaid = paid.reduce((a, b) => a + Number(b.amount), 0);

  return (
    <>
      {payTarget && (
        <PaymentModal
          orderId={payTarget.order_id || payTarget.id}
          orderAmount={Number(payTarget.amount)}
          paymentType="balance"
          retailerId={user?.id}
          retailerName={user?.company_name}
          onSuccess={async () => {
            // Mark invoice as paid
            await supabase.from('invoices').update({ status: 'paid' }).eq('id', payTarget.id);
            setPayTarget(null);
            if (user) loadBills(user.id);
          }}
          onClose={() => setPayTarget(null)}
        />
      )}

      <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Bills</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Bills sent by {user?.wholesaler_name || 'your wholesaler'} after delivery. Pay 50% balance to clear each bill.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
          <StatCard title="Total Bills" value={loading ? '…' : bills.length} icon={<FileText size={20} style={{ color: 'var(--color-info)' }} />} />
          <StatCard
            title="Balance Due"
            value={loading ? '…' : fmt(totalDue)}
            sub={`${unpaid.length} bill${unpaid.length !== 1 ? 's' : ''} unpaid`}
            icon={<Clock size={20} style={{ color: unpaid.length > 0 ? 'var(--color-error)' : 'var(--color-success)' }} />}
          />
          <StatCard title="Total Paid" value={loading ? '…' : fmt(totalPaid)} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</div>
        ) : bills.length === 0 ? (
          <div className="card" style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
            <FileText size={40} style={{ color: 'var(--text-tertiary)', opacity: 0.3, marginBottom: 16 }} />
            <h3 style={{ fontWeight: 600, marginBottom: 8 }}>No bills yet</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', lineHeight: 1.6 }}>
              Bills will appear here once your wholesaler marks your orders as delivered.<br />
              <span style={{ color: 'var(--text-secondary)' }}>You&apos;ll need to pay the 50% balance on each bill.</span>
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {bills.map(bill => {
              const isUnpaid = bill.status !== 'paid';
              const balance = Number(bill.amount) * 0.5;
              const isExpanded = expanded === bill.id;
              const items: any[] = bill.order_items || [];

              return (
                <div key={bill.id} className="card" style={{ overflow: 'hidden', border: isUnpaid ? '1px solid rgba(220,38,38,0.15)' : '1px solid var(--border-default)' }}>
                  {/* Bill header */}
                  <div style={{ padding: 'var(--space-4) var(--space-5)', display: 'flex', alignItems: 'center', gap: 16 }}>
                    {/* Icon */}
                    <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: isUnpaid ? 'rgba(220,38,38,0.08)' : 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FileText size={20} style={{ color: isUnpaid ? 'var(--color-primary)' : 'var(--color-success)' }} />
                    </div>

                    {/* Main info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.875rem', color: 'var(--color-primary)' }}>{bill.id}</span>
                        {bill.order_id && <span style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>Order: {bill.order_id}</span>}
                        <Badge variant={isUnpaid ? 'warning' : 'success'} dot>{isUnpaid ? 'Balance Due' : 'Paid'}</Badge>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Issued: {new Date(bill.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                        {bill.due_date && <> · Due: {new Date(bill.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</>}
                      </div>
                    </div>

                    {/* Amounts */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginBottom: 2 }}>Total Order Value</div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>{fmt(Number(bill.amount))}</div>
                      {isUnpaid && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-error)', fontWeight: 600 }}>
                          Balance due: {fmt(balance)}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <button onClick={() => router.push(`/retailer/invoices/${bill.id}`)}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ExternalLink size={13} /> View Bill
                      </button>
                      <button onClick={() => setExpanded(isExpanded ? null : bill.id)}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Eye size={13} /> {isExpanded ? 'Hide' : 'Preview'}
                      </button>
                      {isUnpaid && (
                        <button onClick={() => setPayTarget(bill)} className="gradient-bg"
                          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 16px', fontSize: '0.8125rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 3px 10px rgba(220,38,38,0.25)', whiteSpace: 'nowrap' }}>
                          <CreditCard size={13} /> Pay {fmt(balance)}
                        </button>
                      )}
                      {!isUnpaid && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8125rem', color: 'var(--color-success)', fontWeight: 700 }}>
                          <CheckCircle2 size={15} /> Cleared
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expanded items */}
                  {isExpanded && (
                    <div style={{ borderTop: '1px solid var(--border-default)', background: 'var(--bg-primary)' }}>
                      <div style={{ padding: 'var(--space-3) var(--space-5)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Line Items
                      </div>
                      {items.length === 0 ? (
                        <div style={{ padding: 'var(--space-4) var(--space-5)', fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>No line items available.</div>
                      ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-default)' }}>
                              {['Product', 'Qty', 'Rate', 'GST', 'Total'].map(h => (
                                <th key={h} style={{ textAlign: 'left', padding: 'var(--space-2) var(--space-5)', fontSize: '0.6875rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {items.map((item: any) => (
                              <tr key={item.id} style={{ borderBottom: '1px solid var(--border-default)' }}>
                                <td style={{ padding: 'var(--space-2) var(--space-5)', fontWeight: 500 }}>{item.product_name}</td>
                                <td style={{ padding: 'var(--space-2) var(--space-5)', color: 'var(--text-secondary)' }}>{item.qty} {item.unit}</td>
                                <td style={{ padding: 'var(--space-2) var(--space-5)' }}>₹{Number(item.rate).toLocaleString('en-IN')}</td>
                                <td style={{ padding: 'var(--space-2) var(--space-5)', color: 'var(--text-tertiary)' }}>{item.gst_rate}%</td>
                                <td style={{ padding: 'var(--space-2) var(--space-5)', fontWeight: 700 }}>₹{Number(item.total_amount || item.qty * item.rate).toLocaleString('en-IN')}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td colSpan={4} style={{ textAlign: 'right', padding: 'var(--space-3) var(--space-5)', fontSize: '0.8125rem', fontWeight: 700 }}>Grand Total</td>
                              <td style={{ padding: 'var(--space-3) var(--space-5)', fontWeight: 800, fontSize: '0.9375rem', color: 'var(--color-primary)' }}>{fmt(Number(bill.amount))}</td>
                            </tr>
                            <tr>
                              <td colSpan={4} style={{ textAlign: 'right', padding: '4px var(--space-5)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>50% Advance (paid)</td>
                              <td style={{ padding: '4px var(--space-5)', fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>✓ {fmt(Number(bill.amount) * 0.5)}</td>
                            </tr>
                            {bill.status !== 'paid' && (
                              <tr>
                                <td colSpan={4} style={{ textAlign: 'right', padding: '4px var(--space-5)', fontSize: '0.75rem', color: 'var(--color-error)', fontWeight: 600 }}>Balance Due</td>
                                <td style={{ padding: '4px var(--space-5)', fontSize: '0.75rem', color: 'var(--color-error)', fontWeight: 700 }}>{fmt(Number(bill.amount) * 0.5)}</td>
                              </tr>
                            )}
                          </tfoot>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
