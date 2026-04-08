'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, FileCheck, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import GSTInvoice, { type InvoiceData } from '@/components/ui/GSTInvoice';

export default function WholesalerInvoiceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<InvoiceData | null>(null);
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session) { router.replace('/login'); return; }

    supabase.from('invoices').select('*, order_items(*)').eq('id', id).single()
      .then(async ({ data: inv }) => {
        if (!inv) { setLoading(false); return; }
        setInvoice(inv);
        setSent(inv.sent_to_retailer || false);

        // Fetch wholesaler info
        const wsId = inv.wholesaler_id || session.id;
        const { data: ws } = await supabase.from('users').select('*').eq('id', wsId).single();
        // Fetch retailer info
        const { data: rt } = inv.retailer_id
          ? await supabase.from('users').select('*').eq('id', inv.retailer_id).single()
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

        // If no items from order_items, create a single line item from the total
        const finalItems = items.length > 0 ? items : [{
          product_name: `Order ${inv.order_id || id}`,
          qty: 1,
          unit: 'LOT',
          rate: Number(inv.amount) / 1.18,
          gst_rate: 18,
        }];

        setData({
          id: inv.id,
          date: inv.date,
          due_date: inv.due_date,
          order_id: inv.order_id,
          seller_name: ws?.company_name || session.company_name,
          seller_gstin: ws?.gstin || session.gstin || 'N/A',
          seller_address: [ws?.address, ws?.city, ws?.state, ws?.pincode].filter(Boolean).join(', ') || 'Address on file',
          seller_phone: ws?.phone || session.phone,
          buyer_name: rt?.company_name || inv.retailer || 'Retailer',
          buyer_gstin: rt?.gstin || 'N/A',
          buyer_address: [rt?.address, rt?.city, rt?.state, rt?.pincode].filter(Boolean).join(', ') || '',
          buyer_phone: rt?.phone || '',
          items: finalItems,
        });
        setLoading(false);
      });
  }, [id, router]);

  const handleSendToRetailer = async () => {
    setSending(true);
    await supabase.from('invoices').update({ sent_to_retailer: true }).eq('id', id);
    // Notify retailer
    if (invoice?.retailer_id) {
      await supabase.from('retailer_notifications').insert({
        retailer_id: invoice.retailer_id,
        title: 'Bill Ready — Payment Due',
        message: `Invoice ${id} has been sent to you. Please pay the 50% balance amount.`,
        type: 'payment',
      });
    }
    setSending(false);
    setSent(true);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-tertiary)' }}>Loading invoice…</div>;
  if (!data) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--color-error)' }}>Invoice not found.</div>;

  return (
    <div className="animate-fade-in-up" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>
          <ArrowLeft size={15} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {sent ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--color-success-bg)', color: 'var(--color-success)', fontWeight: 600, fontSize: '0.875rem' }}>
              <FileCheck size={15} /> Sent to Retailer ✓
            </div>
          ) : (
            <button onClick={handleSendToRetailer} disabled={sending} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 20px', borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--gradient-primary)', color: '#fff', cursor: sending ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '0.875rem', opacity: sending ? 0.8 : 1, boxShadow: '0 4px 12px rgba(220,38,38,0.2)' }}>
              <Send size={15} /> {sending ? 'Sending…' : 'Send Bill to Retailer'}
            </button>
          )}
        </div>
      </div>

      <GSTInvoice data={data} mode="invoice" />
    </div>
  );
}
