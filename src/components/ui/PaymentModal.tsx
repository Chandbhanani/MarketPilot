'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader2, CreditCard, Smartphone, Building2, Shield, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(n);

type Step = 'select' | 'processing' | 'success' | 'failed';

interface PaymentModalProps {
  orderId: string;
  orderAmount: number;
  paymentType: 'advance' | 'balance';
  retailerId: string;
  retailerName: string;
  onSuccess: () => void;
  onClose: () => void;
}

const PAYMENT_METHODS = [
  { id: 'UPI', icon: <Smartphone size={20} />, label: 'UPI', sub: 'GPay, PhonePe, Paytm', color: '#7c3aed' },
  { id: 'Bank Transfer', icon: <Building2 size={20} />, label: 'Bank Transfer', sub: 'NEFT / RTGS / IMPS', color: '#0891b2' },
  { id: 'Cheque', icon: <CreditCard size={20} />, label: 'Cheque', sub: 'Post-dated cheque', color: '#059669' },
];

const PROCESSING_STEPS = [
  'Verifying account details…',
  'Initiating secure transfer…',
  'Contacting payment gateway…',
  'Authorizing transaction…',
  'Confirming with bank…',
  'Recording payment…',
];

export default function PaymentModal({
  orderId, orderAmount, paymentType, retailerId, retailerName, onSuccess, onClose
}: PaymentModalProps) {
  const [step, setStep] = useState<Step>('select');
  const [method, setMethod] = useState('UPI');
  const [processingStep, setProcessingStep] = useState(0);
  const [txnId, setTxnId] = useState('');

  const payAmount = paymentType === 'advance' ? orderAmount * 0.5 : orderAmount * 0.5;
  const label = paymentType === 'advance' ? '50% Advance' : 'Balance 50%';

  const handlePay = async () => {
    setStep('processing');
    setProcessingStep(0);

    // Animate processing steps
    for (let i = 0; i < PROCESSING_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
      setProcessingStep(i);
    }

    // 95% success rate simulation
    const succeed = Math.random() > 0.05;

    if (succeed) {
      const newTxnId = 'TXN' + Math.floor(1000000000 + Math.random() * 9000000000);
      setTxnId(newTxnId);

      // Record payment in DB
      await supabase.from('payments').insert({
        id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
        order_id: orderId,
        retailer: retailerName,
        retailer_id: retailerId,
        date: new Date().toISOString().split('T')[0],
        amount: payAmount,
        method,
        status: 'completed',
        payment_type: paymentType,
      });

      // Add notification
      await supabase.from('retailer_notifications').insert({
        retailer_id: retailerId,
        title: `${label} Payment Confirmed`,
        message: `₹${payAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })} paid for order ${orderId}. Txn ID: ${newTxnId}`,
        type: 'payment',
      });

      setStep('success');
    } else {
      setStep('failed');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: 440, background: 'var(--bg-surface)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.3)', margin: 16 }}>

        {/* Header */}
        <div style={{ padding: '24px 28px 20px', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Lock size={14} style={{ color: 'var(--color-success)' }} />
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-success)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Secure Payment</span>
            </div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0 }}>{label} Payment</h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>Order {orderId}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>{fmt(payAmount)}</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 2 }}>of {fmt(orderAmount)} total</div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px' }}>

          {/* SELECT METHOD */}
          {step === 'select' && (
            <div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>
                {paymentType === 'advance'
                  ? '50% advance payment is required to confirm your order with the wholesaler.'
                  : 'Your order has been delivered! Pay the remaining balance to complete the transaction.'}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {PAYMENT_METHODS.map(pm => (
                  <div key={pm.id} onClick={() => setMethod(pm.id)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, border: `2px solid ${method === pm.id ? pm.color : 'var(--border-default)'}`, background: method === pm.id ? `${pm.color}08` : 'var(--bg-primary)', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${pm.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: pm.color, flexShrink: 0 }}>
                      {pm.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: method === pm.id ? 700 : 500, color: method === pm.id ? pm.color : 'var(--text-primary)' }}>{pm.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{pm.sub}</div>
                    </div>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${method === pm.id ? pm.color : 'var(--border-default)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {method === pm.id && <div style={{ width: 9, height: 9, borderRadius: '50%', background: pm.color }} />}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {paymentType === 'balance' && (
                  <button onClick={onClose} style={{ flex: 1, padding: '13px', fontSize: '0.9rem', fontWeight: 600, borderRadius: 12, border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    Pay Later
                  </button>
                )}
                <button onClick={handlePay} className="gradient-bg" style={{ flex: 2, padding: '13px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: 12, border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 6px 16px rgba(220,38,38,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  Pay {fmt(payAmount)}
                </button>
              </div>
            </div>
          )}

          {/* PROCESSING */}
          {step === 'processing' && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              {/* Animated rings */}
              <div style={{ position: 'relative', width: 96, height: 96, margin: '0 auto 24px' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ position: 'absolute', inset: i * 12, borderRadius: '50%', border: `2px solid rgba(220,38,38,${0.3 - i * 0.08})`, animation: `ping ${1 + i * 0.3}s cubic-bezier(0,0,0.2,1) infinite`, animationDelay: `${i * 0.15}s` }} />
                ))}
                <div style={{ position: 'absolute', inset: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Loader2 size={16} color="#fff" style={{ animation: 'spin 0.8s linear infinite' }} />
                </div>
              </div>

              <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 8 }}>Processing Payment…</h3>
              <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', transition: 'all 0.3s' }}>{PROCESSING_STEPS[processingStep]}</p>
              </div>

              {/* Progress bar */}
              <div style={{ margin: '20px 0 8px', height: 4, background: 'var(--bg-primary)', borderRadius: 9999 }}>
                <div style={{ height: '100%', borderRadius: 9999, background: 'var(--gradient-primary)', width: `${((processingStep + 1) / PROCESSING_STEPS.length) * 100}%`, transition: 'width 0.4s ease' }} />
              </div>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>Do not close this window</p>
            </div>
          )}

          {/* SUCCESS */}
          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', animation: 'bounceIn 0.5s ease' }}>
                <CheckCircle2 size={40} style={{ color: 'var(--color-success)' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>Payment Successful!</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
                {fmt(payAmount)} {label} paid via {method}
              </p>

              {/* Receipt card */}
              <div style={{ background: 'var(--bg-primary)', borderRadius: 12, padding: '16px 20px', marginBottom: 24, textAlign: 'left' }}>
                {[
                  ['Transaction ID', txnId],
                  ['Order ID', orderId],
                  ['Amount', fmt(payAmount)],
                  ['Method', method],
                  ['Time', new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })],
                  ['Status', '✓ Confirmed'],
                ].map(([k, v]) => (
                  <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-default)', fontSize: '0.8125rem' }}>
                    <span style={{ color: 'var(--text-tertiary)' }}>{k}</span>
                    <span style={{ fontWeight: 600, color: k === 'Status' ? 'var(--color-success)' : 'var(--text-primary)', fontFamily: k === 'Transaction ID' || k === 'Order ID' ? 'monospace' : 'inherit', fontSize: '0.75rem' }}>{v}</span>
                  </div>
                ))}
              </div>

              {paymentType === 'advance' && (
                <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.12)', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
                  💡 <strong>Remaining 50% ({fmt(payAmount)})</strong> will be due when your order is delivered.
                </div>
              )}

              <button onClick={onSuccess} className="gradient-bg" style={{ width: '100%', padding: '13px', fontSize: '0.9375rem', fontWeight: 700, borderRadius: 12, border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 6px 16px rgba(220,38,38,0.25)' }}>
                {paymentType === 'advance' ? 'Continue →' : 'Done ✓'}
              </button>
            </div>
          )}

          {/* FAILED */}
          {step === 'failed' && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--color-error-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <XCircle size={40} style={{ color: 'var(--color-error)' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 8 }}>Payment Failed</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
                Transaction was declined by the payment gateway. Please try again with a different method.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={onClose} style={{ flex: 1, padding: '12px', fontSize: '0.875rem', fontWeight: 600, borderRadius: 12, border: '1.5px solid var(--border-default)', background: 'var(--bg-primary)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  Cancel
                </button>
                <button onClick={() => setStep('select')} className="gradient-bg" style={{ flex: 2, padding: '12px', fontSize: '0.875rem', fontWeight: 700, borderRadius: 12, border: 'none', color: '#fff', cursor: 'pointer' }}>
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes ping { 75%, 100% { transform: scale(1.8); opacity: 0; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes bounceIn { 0% { transform: scale(0.5); opacity: 0; } 70% { transform: scale(1.1); } 100% { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  );
}
