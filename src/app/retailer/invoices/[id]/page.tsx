'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import GSTInvoice, { type InvoiceData } from '@/components/ui/GSTInvoice';
import PaymentModal from '@/components/ui/PaymentModal';

export default function RetailerBillDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<InvoiceData | null>(null);
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPay, setShowPay] = useState(false);
  const [user, setUser] = useState<any>(null);

  const load = async () => {
    const session = getSession();
    if (!session) { router.replace('/login'); return; }
    setUser(session);

    const { data: inv } = await supabase.from('invoices').select('*, order_items(*)').eq('id', id).single();
    if (!inv) { setLoading(false); return; }
    setInvoice(inv);

    const { data: ws } = inv.wholesaler_id
      ? await supabase.from('users').select('*').eq('id', inv.wholesaler_id).single()
      : { data: null };

    const items = (inv.order_items || []).map((it: any) => ({
      product_name: it.product_name,
      hsn_code: it.hsn_code || '',
      qty: Number(it.qty),
      unit: it.unit || 'PCS',
      rate: Number(it.rate),
      gst_rate: Number(it.gst_rate || 18),
      taxable_amount: Number(it.taxable_amount || it.qty * it.rate),
      cgst_amount: Number(it.cgst_amount || 0),
      sgst_amount: Number(it.sgst_amount || 0),
      total_amount: Number(it.total_amount || 0),
    }));

    const finalItems = items.length > 0 ? items : [{
      product_name: `Order ${inv.order_id || id}`,
      qty: 1,
      unit: 'LOT',
      rate: Number(inv.amount) / 1.18,
      gst_rate: 18,
    }];

    const grandTotal = finalItems.reduce((a, i) => {
      const taxable = i.taxable_amount ?? i.qty * i.rate;
      const gst = taxable * i.gst_rate / 100;
      return a + (i.total_amount ?? taxable + gst);
    }, 0);

    setData({
      id: inv.id,
      date: inv.date,
      due_date: inv.due_date,
      order_id: inv.order_id,
      seller_name: ws?.company_name || session.wholesaler_name || 'Wholesaler',
      seller_gstin: ws?.gstin || 'N/A',
      seller_address: [ws?.address, ws?.city, ws?.state, ws?.pincode].filter(Boolean).join(', '),
      seller_phone: ws?.phone || '',
      buyer_name: session.company_name,
      buyer_gstin: session.gstin || 'N/A',
      buyer_address: [session.address, session.city, session.state, session.pincode].filter(Boolean).join(', '),
      buyer_phone: session.phone || '',
      items: finalItems,
      advance_paid: grandTotal * 0.5,
    });
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-tertiary)' }}>Loading bill…</div>;
  if (!data) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--color-error)' }}>Bill not found.</div>;

  const grandTotal = data.items.reduce((a, i) => {
    const taxable = (i.taxable_amount ?? 0) || i.qty * i.rate;
    const gst = (i.total_amount ?? 0) || taxable * (1 + i.gst_rate / 100);
    return a + (i.total_amount ?? taxable * (1 + i.gst_rate / 100));
  }, 0);

  return (
    <>
      {showPay && invoice && (
        <PaymentModal
          orderId={invoice.order_id || invoice.id}
          orderAmount={Number(invoice.amount)}
          paymentType="balance"
          retailerId={user?.id}
          retailerName={user?.company_name}
          onSuccess={async () => {
            await supabase.from('invoices').update({ status: 'paid' }).eq('id', id);
            setShowPay(false);
            load();
          }}
          onClose={() => setShowPay(false)}
        />
      )}

      <div className="animate-fade-in-up" style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>
            <ArrowLeft size={15} /> Back
          </button>

          {invoice?.status !== 'paid' && (
            <button onClick={() => setShowPay(true)} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: '0.9375rem', boxShadow: '0 4px 14px rgba(220,38,38,0.25)' }}>
              Pay Balance 50% — ₹{(Number(invoice?.amount || 0) * 0.5).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </button>
          )}
        </div>

        <GSTInvoice data={data} mode="bill" />
      </div>
    </>
  );
}
