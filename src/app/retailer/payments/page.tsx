'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Clock, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import Badge from '@/components/ui/Badge';
import StatCard from '@/components/ui/StatCard';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const PAGE_SIZE = 10;

export default function RetailerPaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pending' | 'history'>('pending');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'retailer') { router.replace('/login'); return; }
    loadData(session.id, session.company_name);
  }, [router]);

  const loadData = async (retailerId: string, companyName: string) => {
    const [{ data: pData }, { data: iData }] = await Promise.all([
      supabase.from('payments').select('*').eq('retailer', retailerId).order('date', { ascending: false }),
      supabase.from('invoices').select('*').or(`retailer.eq.${companyName},retailer.eq.${retailerId}`).order('date', { ascending: false }),
    ]);
    setPayments(pData || []);
    setInvoices(iData || []);
    setLoading(false);
  };

  const pendingInvoices = invoices.filter(i => i.status !== 'paid');
  const paidPayments = payments.filter(p => p.status === 'completed');
  const pendingAmount = pendingInvoices.reduce((a, i) => a + Number(i.amount), 0);
  const paidAmount = paidPayments.reduce((a, p) => a + Number(p.amount), 0);

  const displayData = tab === 'pending' ? pendingInvoices : paidPayments;
  const totalPages = Math.ceil(displayData.length / PAGE_SIZE);
  const paginated = displayData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const statusConfig: Record<string, { variant: 'success' | 'warning' | 'error'; label: string }> = {
    paid: { variant: 'success', label: 'Paid' },
    unpaid: { variant: 'warning', label: 'Unpaid' },
    overdue: { variant: 'error', label: 'Overdue' },
    completed: { variant: 'success', label: 'Completed' },
    pending: { variant: 'warning', label: 'Pending' },
    failed: { variant: 'error', label: 'Failed' },
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Payments</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Track your pending dues and payment history</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        <StatCard title="Pending Amount" value={loading ? '…' : fmt(pendingAmount)} icon={<Clock size={20} style={{ color: 'var(--color-warning)' }} />} sub={`${pendingInvoices.length} invoices outstanding`} />
        <StatCard title="Total Paid" value={loading ? '…' : fmt(paidAmount)} icon={<CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />} sub={`${paidPayments.length} payments completed`} />
        <StatCard title="Overdue" value={loading ? '…' : invoices.filter(i => i.status === 'overdue').length} icon={<AlertCircle size={20} style={{ color: 'var(--color-error)' }} />} sub="Immediate action needed" />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-default)' }}>
          {(['pending', 'history'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setPage(1); }}
              style={{ flex: 1, padding: 'var(--space-3) var(--space-5)', fontSize: '0.875rem', fontWeight: tab === t ? 700 : 500, color: tab === t ? 'var(--color-primary)' : 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', borderBottom: tab === t ? '2px solid var(--color-primary)' : '2px solid transparent', transition: 'all var(--duration-fast)', marginBottom: -1 }}>
              {t === 'pending' ? `Pending (${pendingInvoices.length})` : `Payment History (${paidPayments.length})`}
            </button>
          ))}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-default)' }}>
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {tab === 'pending' ? 'Invoice ID' : 'Payment ID'}
                </th>
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                {tab === 'pending' && <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Due Date</th>}
                {tab === 'history' && <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Method</th>}
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount</th>
                <th style={{ textAlign: 'left', padding: 'var(--space-3) var(--space-4)', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading…</td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--text-tertiary)' }}>
                  {tab === 'pending' ? '🎉 No pending dues!' : 'No payments recorded yet.'}
                </td></tr>
              ) : paginated.map((row: any) => (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--border-default)', transition: 'background var(--duration-fast)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-primary)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.75rem' }}>{row.id}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{new Date(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  {tab === 'pending' && <td style={{ padding: 'var(--space-3) var(--space-4)', color: row.status === 'overdue' ? 'var(--color-error)' : 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: row.status === 'overdue' ? 600 : 400 }}>{new Date(row.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>}
                  {tab === 'history' && <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{row.method}</td>}
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 700 }}>{fmt(Number(row.amount))}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}><Badge variant={statusConfig[row.status]?.variant} dot>{statusConfig[row.status]?.label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-5)', borderTop: '1px solid var(--border-default)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, displayData.length)} of {displayData.length}</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1 }}><ChevronLeft size={15} /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={p === page ? 'gradient-bg' : ''} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', border: 'none', cursor: 'pointer', color: p === page ? '#fff' : 'var(--text-secondary)', background: p === page ? undefined : 'transparent' }}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1 }}><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
