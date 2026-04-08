'use client';

import React from 'react';
import { Printer } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n);
const fmtCur = (n: number) => '₹' + fmt(n);

function numToWords(n: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const convert = (num: number): string => {
    if (num === 0) return '';
    if (num < 20) return ones[num] + ' ';
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? '-' + ones[num % 10] : '') + ' ';
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred ' + convert(num % 100);
    if (num < 100000) return convert(Math.floor(num / 1000)) + 'Thousand ' + convert(num % 1000);
    if (num < 10000000) return convert(Math.floor(num / 100000)) + 'Lakh ' + convert(num % 100000);
    return convert(Math.floor(num / 10000000)) + 'Crore ' + convert(num % 10000000);
  };
  const whole = Math.floor(n);
  const paise = Math.round((n - whole) * 100);
  const words = convert(whole).trim();
  return words + ' Rupees' + (paise > 0 ? ' and ' + convert(paise).trim() + ' Paise' : '') + ' Only';
}

export interface InvoiceItem {
  product_name: string;
  hsn_code?: string;
  qty: number;
  unit: string;
  rate: number;
  gst_rate: number;
  taxable_amount?: number;
  cgst_amount?: number;
  sgst_amount?: number;
  total_amount?: number;
}

export interface InvoiceData {
  id: string;
  date: string;
  due_date?: string;
  order_id?: string;
  // Seller (Wholesaler)
  seller_name: string;
  seller_gstin?: string;
  seller_address?: string;
  seller_phone?: string;
  seller_email?: string;
  // Buyer (Retailer)
  buyer_name: string;
  buyer_gstin?: string;
  buyer_address?: string;
  buyer_phone?: string;
  // Items
  items: InvoiceItem[];
  // Payment
  advance_paid?: number;
}

interface Props {
  data: InvoiceData;
  mode?: 'invoice' | 'bill'; // invoice = wholesaler view, bill = retailer view
}

export default function GSTInvoice({ data, mode = 'invoice' }: Props) {
  const items = data.items.map(item => {
    const taxable = item.taxable_amount ?? (item.qty * item.rate);
    const gstAmt = item.cgst_amount != null ? (item.cgst_amount + (item.sgst_amount ?? 0)) : (taxable * item.gst_rate / 100);
    const cgst = item.cgst_amount ?? (taxable * item.gst_rate / 200);
    const sgst = item.sgst_amount ?? (taxable * item.gst_rate / 200);
    const total = item.total_amount ?? (taxable + gstAmt);
    return { ...item, taxable, cgst, sgst, gstAmt, total };
  });

  const totalTaxable = items.reduce((a, i) => a + i.taxable, 0);
  const totalCgst = items.reduce((a, i) => a + i.cgst, 0);
  const totalSgst = items.reduce((a, i) => a + i.sgst, 0);
  const grandTotal = items.reduce((a, i) => a + i.total, 0);
  const balance = data.advance_paid != null ? grandTotal - data.advance_paid : grandTotal;

  const handlePrint = () => window.print();

  const cell = (content: React.ReactNode, style?: React.CSSProperties) => (
    <td style={{ padding: '6px 10px', border: '1px solid #ccc', verticalAlign: 'top', ...style }}>{content}</td>
  );

  return (
    <div>
      {/* Print button - hidden on print */}
      <div className="no-print" style={{ marginBottom: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', background: 'var(--gradient-primary)', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220,38,38,0.25)' }}>
          <Printer size={16} /> Print / Download
        </button>
      </div>

      {/* Invoice Document */}
      <div id="invoice-doc" style={{ background: '#fff', color: '#000', fontFamily: 'Arial, sans-serif', fontSize: '12px', maxWidth: 900, margin: '0 auto', border: '2px solid #333', padding: 0 }}>
        {/* Header */}
        <div style={{ background: '#1a1a2e', color: '#fff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>MarketPilot</div>
            <div style={{ fontSize: '10px', opacity: 0.7, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.1em' }}>B2B Trade Platform</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {mode === 'bill' ? 'Tax Invoice / Bill' : 'Tax Invoice'}
            </div>
            <div style={{ fontSize: '11px', opacity: 0.8, marginTop: 4 }}>Original for Recipient</div>
          </div>
        </div>

        {/* Invoice meta */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '2px solid #333' }}>
          <div style={{ padding: '12px 20px', borderRight: '1px solid #ccc' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 4 }}>Invoice Details</div>
            <table style={{ fontSize: '12px', borderCollapse: 'collapse', width: '100%' }}>
              <tbody>
                {[
                  ['Invoice No.', data.id],
                  ['Invoice Date', new Date(data.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })],
                  ...(data.due_date ? [['Due Date', new Date(data.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })]] : []),
                  ...(data.order_id ? [['Order Ref.', data.order_id]] : []),
                ].map(([k, v]) => (
                  <tr key={k as string}>
                    <td style={{ color: '#666', padding: '2px 0', paddingRight: 12, whiteSpace: 'nowrap' }}>{k}</td>
                    <td style={{ fontWeight: 600, padding: '2px 0' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px', background: '#f8f8f8' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 4 }}>Place of Supply</div>
            <div style={{ fontWeight: 600 }}>Maharashtra (27)</div>
            <div style={{ fontSize: '10px', color: '#999', marginTop: 4 }}>Intra-state supply — CGST + SGST applicable</div>
          </div>
        </div>

        {/* Seller & Buyer */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '2px solid #333' }}>
          {/* Seller */}
          <div style={{ padding: '14px 20px', borderRight: '1px solid #ccc' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 6 }}>Bill From (Seller / Supplier)</div>
            <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: 4 }}>{data.seller_name}</div>
            {data.seller_gstin && <div style={{ fontSize: '11px', marginBottom: 2 }}><strong>GSTIN:</strong> <span style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}>{data.seller_gstin}</span></div>}
            {data.seller_address && <div style={{ fontSize: '11px', color: '#444', lineHeight: 1.5, marginTop: 4 }}>{data.seller_address}</div>}
            {data.seller_phone && <div style={{ fontSize: '11px', marginTop: 4 }}>📞 {data.seller_phone}</div>}
            {data.seller_email && <div style={{ fontSize: '11px' }}>✉ {data.seller_email}</div>}
          </div>
          {/* Buyer */}
          <div style={{ padding: '14px 20px', background: '#fffef5' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 6 }}>Bill To (Buyer / Receiver)</div>
            <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: 4 }}>{data.buyer_name}</div>
            {data.buyer_gstin && <div style={{ fontSize: '11px', marginBottom: 2 }}><strong>GSTIN:</strong> <span style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}>{data.buyer_gstin}</span></div>}
            {data.buyer_address && <div style={{ fontSize: '11px', color: '#444', lineHeight: 1.5, marginTop: 4 }}>{data.buyer_address}</div>}
            {data.buyer_phone && <div style={{ fontSize: '11px', marginTop: 4 }}>📞 {data.buyer_phone}</div>}
          </div>
        </div>

        {/* Items table */}
        <div style={{ padding: '0 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
            <thead>
              <tr style={{ background: '#2d2d2d', color: '#fff' }}>
                {['#', 'Product / Description', 'HSN', 'Qty', 'Unit', 'Rate (₹)', 'Taxable (₹)', 'CGST %', 'CGST (₹)', 'SGST %', 'SGST (₹)', 'Total (₹)'].map(h => (
                  <th key={h} style={{ padding: '8px 8px', textAlign: h === '#' || h === 'Qty' ? 'center' : h.includes('₹') || h.includes('%') ? 'right' : 'left', fontWeight: 700, fontSize: '10px', letterSpacing: '0.04em', borderRight: '1px solid #555' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#fafafa', borderBottom: '1px solid #ddd' }}>
                  {cell(i + 1, { textAlign: 'center', color: '#888' })}
                  {cell(<><div style={{ fontWeight: 600 }}>{item.product_name}</div></>)}
                  {cell(item.hsn_code || '—', { textAlign: 'center', fontFamily: 'monospace', fontSize: '10px', color: '#666' })}
                  {cell(item.qty, { textAlign: 'right' })}
                  {cell(item.unit, { textAlign: 'center', color: '#666' })}
                  {cell(fmt(item.rate), { textAlign: 'right' })}
                  {cell(fmt(item.taxable), { textAlign: 'right' })}
                  {cell((item.gst_rate / 2).toFixed(1) + '%', { textAlign: 'right', color: '#666' })}
                  {cell(fmt(item.cgst), { textAlign: 'right' })}
                  {cell((item.gst_rate / 2).toFixed(1) + '%', { textAlign: 'right', color: '#666' })}
                  {cell(fmt(item.sgst), { textAlign: 'right' })}
                  {cell(<strong>{fmt(item.total)}</strong>, { textAlign: 'right' })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f0f0f0', fontWeight: 700 }}>
                <td colSpan={6} style={{ padding: '8px 10px', border: '1px solid #ccc', textAlign: 'right', fontWeight: 700, textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.05em' }}>Totals</td>
                <td style={{ padding: '8px 10px', border: '1px solid #ccc', textAlign: 'right' }}>{fmt(totalTaxable)}</td>
                <td style={{ border: '1px solid #ccc' }} />
                <td style={{ padding: '8px 10px', border: '1px solid #ccc', textAlign: 'right' }}>{fmt(totalCgst)}</td>
                <td style={{ border: '1px solid #ccc' }} />
                <td style={{ padding: '8px 10px', border: '1px solid #ccc', textAlign: 'right' }}>{fmt(totalSgst)}</td>
                <td style={{ padding: '8px 10px', border: '1px solid #ccc', textAlign: 'right' }}>{fmt(grandTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* GST Summary + Totals */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '2px solid #333', borderBottom: '2px solid #333' }}>
          {/* GST Summary */}
          <div style={{ padding: '14px 20px', borderRight: '1px solid #ccc' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>GST Summary</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
              <thead>
                <tr style={{ background: '#eee' }}>
                  {['GST Rate', 'Taxable', 'CGST', 'SGST', 'Total Tax'].map(h => (
                    <th key={h} style={{ padding: '4px 8px', border: '1px solid #ccc', textAlign: 'right', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...new Set(items.map(i => i.gst_rate))].sort().map(rate => {
                  const rateItems = items.filter(i => i.gst_rate === rate);
                  const tax = rateItems.reduce((a, i) => a + i.taxable, 0);
                  const cg = rateItems.reduce((a, i) => a + i.cgst, 0);
                  const sg = rateItems.reduce((a, i) => a + i.sgst, 0);
                  return (
                    <tr key={rate} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{rate}%</td>
                      <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(tax)}</td>
                      <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(cg)}</td>
                      <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(sg)}</td>
                      <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc', fontWeight: 700 }}>{fmt(cg + sg)}</td>
                    </tr>
                  );
                })}
                <tr style={{ background: '#f0f0f0', fontWeight: 700 }}>
                  <td style={{ padding: '4px 8px', border: '1px solid #ccc' }}>Total</td>
                  <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(totalTaxable)}</td>
                  <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(totalCgst)}</td>
                  <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(totalSgst)}</td>
                  <td style={{ padding: '4px 8px', textAlign: 'right', border: '1px solid #ccc' }}>{fmt(totalCgst + totalSgst)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div style={{ padding: '14px 20px', background: '#fffef5' }}>
            <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>Amount Summary</div>
            {[
              ['Taxable Amount', fmt(totalTaxable)],
              ['CGST', fmt(totalCgst)],
              ['SGST', fmt(totalSgst)],
              ...(data.advance_paid != null ? [
                ['Grand Total', fmtCur(grandTotal)],
                ['50% Advance Paid', '(' + fmtCur(data.advance_paid) + ')'],
              ] : [['Grand Total', fmtCur(grandTotal)]]),
            ].map(([k, v], i, arr) => {
              const isLast = i === arr.length - 1;
              const isSecondLast = data.advance_paid != null && i === arr.length - 2;
              return (
                <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderTop: isSecondLast ? '2px solid #333' : '1px solid #eee', marginTop: isSecondLast ? 6 : 0 }}>
                  <span style={{ color: isLast ? '#333' : '#666', fontWeight: isLast ? 700 : 400 }}>{k}</span>
                  <span style={{ fontWeight: isLast ? 800 : 500, fontSize: isLast ? '14px' : '12px' }}>{v}</span>
                </div>
              );
            })}
            {data.advance_paid != null && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: 4, background: balance > 0 ? '#fff3f3' : '#f0fff4', border: `1px solid ${balance > 0 ? '#fca5a5' : '#86efac'}`, marginTop: 8 }}>
                <span style={{ fontWeight: 700, color: balance > 0 ? '#dc2626' : '#16a34a' }}>Balance Due</span>
                <span style={{ fontWeight: 800, fontSize: '15px', color: balance > 0 ? '#dc2626' : '#16a34a' }}>{fmtCur(balance)}</span>
              </div>
            )}
            <div style={{ marginTop: 10, padding: '8px 10px', background: '#f0f0f0', borderRadius: 4, fontSize: '10px', fontStyle: 'italic', color: '#555', lineHeight: 1.5 }}>
              <strong>Amount in Words:</strong><br />
              {numToWords(grandTotal)}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '16px 20px', gap: 20 }}>
          <div>
            <div style={{ fontSize: '10px', color: '#666', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Terms &amp; Conditions</div>
            <div style={{ fontSize: '10px', color: '#555', lineHeight: 1.7 }}>
              1. Payment due as per due date specified above.<br />
              2. Goods once sold will not be returned without prior approval.<br />
              3. Subject to local jurisdiction.<br />
              4. This is a computer-generated invoice. No signature required.
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '10px', color: '#666', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 40 }}>Authorised Signatory</div>
            <div style={{ borderTop: '1px solid #333', paddingTop: 6, fontSize: '11px', fontWeight: 700 }}>{data.seller_name}</div>
            <div style={{ fontSize: '10px', color: '#888', marginTop: 2 }}>Signature &amp; Stamp</div>
          </div>
        </div>

        <div style={{ background: '#1a1a2e', color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: '6px', fontSize: '9px', letterSpacing: '0.06em' }}>
          GENERATED BY MARKETPILOT · GST COMPLIANT TAX INVOICE
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #invoice-doc, #invoice-doc * { visibility: visible; }
          #invoice-doc { position: fixed; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}
