'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  ScanLine, Upload, FileText, CheckCircle2, AlertCircle,
  X, CloudUpload, Image as ImageIcon, Clock, Eye, Trash2,
  Copy, ChevronDown, ChevronUp, Loader2, FileSearch,
  Database, Check, XCircle,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase';

interface ExtractedField { key: string; value: string; confidence?: number; }
interface OcrRecord {
  id: string;
  file_name: string;
  file_size: string;
  file_type: string;
  status: 'processing' | 'completed' | 'failed';
  extracted_text?: string;
  extracted_fields?: ExtractedField[];
  fields_count: number;
  confidence: number;
  created_at: string;
  accepted?: boolean;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

/* ─── Enhanced field parser with table-aware detection ─── */
function parseFields(text: string): ExtractedField[] {
  const fields: ExtractedField[] = [];
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Header-row detection: look for pipe-separated or tab-separated table rows
  const tableHeaderIdx = lines.findIndex(l =>
    /invoice\s*(id|no|number)/i.test(l) && /(retailer|vendor|customer|order|date|amount|status)/i.test(l)
  );

  if (tableHeaderIdx >= 0) {
    // This looks like a table — parse header + data rows
    const headerLine = lines[tableHeaderIdx];
    const sep = headerLine.includes('|') ? '|' : headerLine.includes('\t') ? '\t' : /\s{2,}/;
    const headers = headerLine.split(sep).map(h => h.trim()).filter(Boolean);

    for (let i = tableHeaderIdx + 1; i < lines.length && i < tableHeaderIdx + 20; i++) {
      const row = lines[i];
      if (!row || row.replace(/[-|=\s]/g, '').length < 2) continue;
      const cols = row.split(sep).map(c => c.trim()).filter(Boolean);
      if (cols.length >= 3) {
        headers.forEach((h, idx) => {
          if (cols[idx]) {
            fields.push({ key: h, value: cols[idx], confidence: 95 });
          }
        });
        break; // take first data row for structured extraction
      }
    }
    if (fields.length > 0) return fields;
  }

  // Regex-based extraction with confidence scoring
  const patterns: [string, RegExp, number][] = [
    ['Invoice Number', /invoice\s*(?:no|number|#|id)[:\s]*([A-Z0-9\-\/]+)/i, 95],
    ['Invoice Date', /(?:invoice\s*)?date[:\s]*(\d{1,4}[\/-]\d{1,2}[\/-]\d{2,4})/i, 90],
    ['Due Date', /due\s*date[:\s]*(\d{1,4}[\/-]\d{1,2}[\/-]\d{2,4})/i, 90],
    ['PO Number', /p\.?o\.?\s*(?:no|number|#)[:\s]*([A-Z0-9\-\/]+)/i, 92],
    ['Order ID', /order\s*(?:id|no|number|#)[:\s]*([A-Z0-9\-\/]+)/i, 92],
    ['Vendor / Supplier', /(?:vendor|supplier|from|bill\s+from)[:\s]*(.+)/i, 85],
    ['Retailer / Customer', /(?:retailer|bill\s*to|customer|client)[:\s]*(.+)/i, 85],
    ['Subtotal', /sub\s*total[:\s]*(?:rs\.?|₹|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i, 88],
    ['Tax / GST', /(?:tax|gst|igst|cgst|sgst)[:\s]*(?:rs\.?|₹|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i, 87],
    ['Total Amount', /(?:total\s*amount|grand\s*total|net\s*amount|amount\s*due|total)[:\s]*(?:rs\.?|₹|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i, 92],
    ['Amount', /(?:amount)[:\s]*(?:rs\.?|₹|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i, 80],
    ['Status', /(?:status|payment\s*status)[:\s]*(paid|unpaid|overdue|pending|delivered|processing|shipped|cancelled)/i, 93],
    ['GSTIN', /gstin[:\s]*([A-Z0-9]{15})/i, 95],
    ['Phone', /(?:phone|tel|mobile|mob)[:\s]*([\+\d\s\-()]{8,})/i, 80],
    ['Email', /([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/, 90],
    ['Items Count', /(?:items|qty|quantity|no\.?\s*of\s*items)[:\s]*(\d+)/i, 85],
  ];

  for (const [label, regex, conf] of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      const val = match[1].trim().replace(/\s+/g, ' ').slice(0, 80);
      if (!fields.find(f => f.key === label)) {
        fields.push({ key: label, value: val, confidence: conf });
      }
    }
  }

  // Fallback: pull lines that look like "Key: Value"
  if (fields.length < 3) {
    for (const line of lines.slice(0, 30)) {
      const kv = line.match(/^([A-Za-z\s]{2,25})[:\-]\s*(.+)$/);
      if (kv && kv[2].length < 80 && !fields.find(f => f.key === kv[1].trim())) {
        fields.push({ key: kv[1].trim(), value: kv[2].trim(), confidence: 70 });
        if (fields.length >= 12) break;
      }
    }
  }

  return fields;
}

/* ─── PDF to images via pdfjs-dist ─── */
async function pdfToImages(file: File): Promise<HTMLCanvasElement[]> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const canvases: HTMLCanvasElement[] = [];

  const maxPages = Math.min(pdf.numPages, 5); // limit to 5 pages
  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 2.0; // high-res for better OCR
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await (page as any).render({ canvasContext: ctx as any, viewport }).promise;
    canvases.push(canvas);
  }
  return canvases;
}

/* ─── OCR engine ─── */
async function runOcr(file: File): Promise<{ text: string; confidence: number }> {
  const Tesseract = (await import('tesseract.js')).default;

  if (file.type === 'application/pdf') {
    // Convert PDF pages to images, then OCR each
    const canvases = await pdfToImages(file);
    let allText = '';
    let totalConf = 0;

    for (const canvas of canvases) {
      const result = await Tesseract.recognize(canvas, 'eng', { logger: () => {} });
      allText += result.data.text + '\n';
      totalConf += result.data.confidence;
    }

    return {
      text: allText,
      confidence: Math.round(totalConf / canvases.length),
    };
  }

  // Image files
  const result = await Tesseract.recognize(file, 'eng', { logger: () => {} });
  return {
    text: result.data.text,
    confidence: Math.round(result.data.confidence),
  };
}

export default function OcrUploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<OcrRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [viewRecord, setViewRecord] = useState<OcrRecord | null>(null);
  const [expandText, setExpandText] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OcrRecord | null>(null);
  const [acceptTarget, setAcceptTarget] = useState<OcrRecord | null>(null);
  const [acceptTable, setAcceptTable] = useState<string>('invoices'); // target table
  const [inserting, setInserting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchUploads = useCallback(async () => {
    const { data } = await supabase
      .from('ocr_uploads')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setUploads(data);
    setLoadingHistory(false);
  }, []);

  useEffect(() => { fetchUploads(); }, [fetchUploads]);

  const processFiles = async (files: File[]) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'image/bmp'];
    const valid = files.filter(f => validTypes.includes(f.type) && f.size < 15 * 1024 * 1024);
    if (!valid.length) return;

    const records: OcrRecord[] = valid.map(f => ({
      id: 'OCR-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      file_name: f.name,
      file_size: formatBytes(f.size),
      file_type: f.type,
      status: 'processing' as const,
      fields_count: 0,
      confidence: 0,
      created_at: new Date().toISOString(),
    }));

    await supabase.from('ocr_uploads').insert(records);
    await fetchUploads();

    for (let i = 0; i < valid.length; i++) {
      const file = valid[i];
      const rec = records[i];
      try {
        const { text, confidence } = await runOcr(file);
        const fields = parseFields(text);
        await supabase.from('ocr_uploads').update({
          status: 'completed',
          extracted_text: text.slice(0, 8000),
          extracted_fields: fields,
          fields_count: fields.length,
          confidence,
        }).eq('id', rec.id);
      } catch (err: any) {
        await supabase.from('ocr_uploads').update({
          status: 'failed',
          extracted_text: err.message || 'Unknown processing error'
        }).eq('id', rec.id);
      }
      await fetchUploads();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    processFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from('ocr_uploads').delete().eq('id', deleteTarget.id);
    setDeleteTarget(null); setViewRecord(null); fetchUploads();
  };

  const copyText = () => {
    if (viewRecord?.extracted_text) {
      navigator.clipboard.writeText(viewRecord.extracted_text);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    }
  };

  /* ─── Accept / Reject: Insert extracted data into a real DB table ─── */
  const handleAccept = async () => {
    if (!acceptTarget || !acceptTarget.extracted_fields) return;
    setInserting(true);
    const f = acceptTarget.extracted_fields as ExtractedField[];
    const getVal = (keys: string[]) => {
      const found = f.find(x => keys.some(k => x.key.toLowerCase().includes(k.toLowerCase())));
      return found?.value || '';
    };

    try {
      if (acceptTable === 'invoices') {
        const id = getVal(['Invoice Number', 'Invoice ID']) || ('INV-' + Math.floor(1000 + Math.random() * 9000));
        await supabase.from('invoices').insert({
          id,
          order_id: getVal(['Order ID', 'PO Number']) || null,
          retailer: getVal(['Retailer', 'Customer', 'Vendor', 'Bill To']) || 'Unknown',
          date: getVal(['Invoice Date', 'Date']) || new Date().toISOString().split('T')[0],
          due_date: getVal(['Due Date']) || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          amount: parseFloat(getVal(['Total Amount', 'Amount', 'Subtotal']).replace(/,/g, '')) || 0,
          status: getVal(['Status']).toLowerCase() || 'unpaid',
        });
      } else if (acceptTable === 'orders') {
        const id = getVal(['Order ID', 'PO Number']) || ('ORD-' + Math.floor(1000 + Math.random() * 9000));
        await supabase.from('orders').insert({
          id,
          retailer: getVal(['Retailer', 'Customer', 'Vendor', 'Bill To']) || 'Unknown',
          date: getVal(['Invoice Date', 'Date', 'Order Date']) || new Date().toISOString().split('T')[0],
          items: parseInt(getVal(['Items', 'Qty', 'Quantity'])) || 1,
          amount: parseFloat(getVal(['Total Amount', 'Amount']).replace(/,/g, '')) || 0,
          status: getVal(['Status']).toLowerCase() || 'pending',
        });
      } else if (acceptTable === 'payments') {
        const id = getVal(['Payment ID', 'Transaction ID']) || ('PAY-' + Math.floor(1000 + Math.random() * 9000));
        await supabase.from('payments').insert({
          id,
          retailer: getVal(['Retailer', 'Customer', 'Vendor']) || 'Unknown',
          date: getVal(['Date', 'Payment Date']) || new Date().toISOString().split('T')[0],
          amount: parseFloat(getVal(['Total Amount', 'Amount']).replace(/,/g, '')) || 0,
          method: getVal(['Method', 'Payment Method']) || 'bank_transfer',
          status: getVal(['Status']).toLowerCase() || 'completed',
          invoice_id: getVal(['Invoice Number', 'Invoice ID']) || null,
        });
      }

      // Mark record as accepted in DB
      await supabase.from('ocr_uploads').update({ accepted: true } as any).eq('id', acceptTarget.id);
      setAcceptTarget(null);
      setViewRecord(null);
      await fetchUploads();
    } catch (err: any) {
      alert('Failed to insert record: ' + (err.message || 'Unknown error'));
    }
    setInserting(false);
  };

  const handleReject = async () => {
    if (!acceptTarget) return;
    await supabase.from('ocr_uploads').update({ accepted: false } as any).eq('id', acceptTarget.id);
    setAcceptTarget(null);
    await fetchUploads();
  };

  const completedCount = uploads.filter(u => u.status === 'completed').length;
  const processingCount = uploads.filter(u => u.status === 'processing').length;
  const totalFields = uploads.reduce((a: number, u: OcrRecord) => a + (u.fields_count || 0), 0);
  const avgConf = completedCount ? Math.round(uploads.filter(u => u.status === 'completed').reduce((a: number, u: OcrRecord) => a + u.confidence, 0) / completedCount) : 0;

  /* ─── Confidence color helper ─── */
  const confColor = (c: number) => c >= 90 ? 'var(--color-success)' : c >= 75 ? 'var(--color-warning)' : 'var(--color-error)';

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

      {/* ─── View / Extract Modal ─── */}
      <Modal isOpen={!!viewRecord} onClose={() => { setViewRecord(null); setExpandText(false); }} title="Extracted Data" size="lg">
        {viewRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* File header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
              <FileText size={20} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{viewRecord.file_name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  {viewRecord.file_size} · Confidence: <span style={{ color: confColor(viewRecord.confidence), fontWeight: 700 }}>{viewRecord.confidence}%</span>
                </p>
              </div>
              <Badge variant={viewRecord.status === 'completed' ? 'success' : viewRecord.status === 'processing' ? 'warning' : 'error'} dot>
                {viewRecord.status === 'completed' ? 'Done' : viewRecord.status === 'processing' ? 'Processing' : 'Failed'}
              </Badge>
            </div>

            {/* Extracted fields with confidence bars */}
            {viewRecord.extracted_fields && viewRecord.extracted_fields.length > 0 ? (
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-3)' }}>
                  Extracted Fields ({viewRecord.fields_count})
                </p>
                <div style={{ border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                  {(viewRecord.extracted_fields as ExtractedField[]).map((f, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 60px', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-4)', borderBottom: i < viewRecord.extracted_fields!.length - 1 ? '1px solid var(--border-default)' : 'none', background: i % 2 === 0 ? 'var(--bg-surface)' : 'var(--bg-primary)', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{f.key}</span>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', wordBreak: 'break-all' }}>{f.value}</span>
                      {f.confidence && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--bg-primary)', overflow: 'hidden' }}>
                            <div style={{ width: `${f.confidence}%`, height: '100%', borderRadius: 2, background: confColor(f.confidence), transition: 'width 0.3s' }} />
                          </div>
                          <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: confColor(f.confidence) }}>{f.confidence}%</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : viewRecord.status === 'completed' ? (
              <div style={{ padding: 'var(--space-5)', textAlign: 'center', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
                No structured fields detected. See raw text below.
              </div>
            ) : null}

            {/* Raw text */}
            {viewRecord.extracted_text && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Raw Extracted Text</p>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <button onClick={copyText} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 500, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                      <Copy size={12} /> {copied ? 'Copied!' : 'Copy'}
                    </button>
                    <button onClick={() => setExpandText(e => !e)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 500, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                      {expandText ? <><ChevronUp size={12} /> Collapse</> : <><ChevronDown size={12} /> Expand</>}
                    </button>
                  </div>
                </div>
                <pre style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace', overflowX: 'auto', overflowY: 'auto', maxHeight: expandText ? 600 : 200, whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: 1.6, transition: 'max-height 0.3s ease' }}>
                  {viewRecord.extracted_text}
                </pre>
              </div>
            )}

            {/* Action bar: Accept / Reject / Delete */}
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'space-between', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-default)' }}>
              <button onClick={() => { setDeleteTarget(viewRecord); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-error)', color: 'var(--color-error)', background: 'transparent', cursor: 'pointer' }}>
                <Trash2 size={14} /> Delete
              </button>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                {viewRecord.status === 'completed' && !(viewRecord as any).accepted && (
                  <>
                    <button onClick={() => { handleReject(); setViewRecord(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 600, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                      <XCircle size={14} /> Reject
                    </button>
                    <button onClick={() => { setAcceptTarget(viewRecord); }} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', fontSize: '0.8125rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer' }}>
                      <Database size={14} /> Accept & Insert
                    </button>
                  </>
                )}
                {(viewRecord as any).accepted === true && (
                  <Badge variant="success" dot>Accepted — Inserted into DB</Badge>
                )}
                {(viewRecord as any).accepted === false && (
                  <Badge variant="error" dot>Rejected</Badge>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ─── Accept confirmation modal ─── */}
      <Modal isOpen={!!acceptTarget} onClose={() => setAcceptTarget(null)} title="Insert Extracted Data" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Choose which table to insert the extracted data into. Fields will be automatically mapped.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {[
              { value: 'invoices', label: 'Invoices', icon: <FileText size={16} />, desc: 'Insert as a new invoice record' },
              { value: 'orders', label: 'Orders', icon: <Database size={16} />, desc: 'Insert as a new order record' },
              { value: 'payments', label: 'Payments', icon: <CheckCircle2 size={16} />, desc: 'Insert as a new payment record' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setAcceptTable(opt.value)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                  padding: 'var(--space-3) var(--space-4)',
                  borderRadius: 'var(--radius-lg)',
                  border: acceptTable === opt.value ? '2px solid var(--color-primary)' : '1px solid var(--border-default)',
                  background: acceptTable === opt.value ? 'var(--color-primary-alpha, rgba(99,102,241,0.08))' : 'var(--bg-surface)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: acceptTable === opt.value ? 'var(--color-primary)' : 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: acceptTable === opt.value ? '#fff' : 'var(--text-tertiary)', transition: 'all 0.15s' }}>
                  {opt.icon}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{opt.label}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{opt.desc}</p>
                </div>
                {acceptTable === opt.value && <Check size={18} style={{ marginLeft: 'auto', color: 'var(--color-primary)' }} />}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
            <button onClick={() => setAcceptTarget(null)} style={{ padding: '10px 16px', fontSize: '0.8125rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}>Cancel</button>
            <button
              onClick={handleAccept}
              disabled={inserting}
              className="gradient-bg"
              style={{ padding: '10px 24px', fontSize: '0.8125rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: inserting ? 'not-allowed' : 'pointer', opacity: inserting ? 0.7 : 1 }}
            >
              {inserting ? 'Inserting…' : 'Confirm & Insert'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Deletion" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <div style={{ 
              width: 48, 
              height: 48, 
              borderRadius: '16px', 
              background: '#fef2f2', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#dc2626', 
              flexShrink: 0,
              border: '1px solid #fee2e2'
            }}>
              <Trash2 size={24} />
            </div>
            <div>
              <p style={{ fontSize: '1rem', fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>Delete this upload?</p>
              <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5, fontWeight: 500 }}>
                Are you sure you want to remove <strong>{deleteTarget?.file_name}</strong>? This will permanently delete the file and all its extracted data.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', paddingTop: 'var(--space-2)' }}>
            <button 
              onClick={() => setDeleteTarget(null)} 
              style={{ padding: '10px 20px', fontSize: '0.875rem', fontWeight: 700, borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#475569' }}
            >
              Cancel
            </button>
            <button 
              onClick={handleDelete} 
              className="gradient-bg" 
              style={{ padding: '10px 24px', fontSize: '0.875rem', fontWeight: 700, borderRadius: '12px', border: 'none', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)' }}
            >
              Delete Permanently
            </button>
          </div>
        </div>
      </Modal>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>OCR Upload</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Upload invoices, bills or POs — we'll extract the data automatically</p>
        </div>
        <button onClick={() => fileInputRef.current?.click()} className="gradient-bg" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: '0.8125rem', fontWeight: 500, borderRadius: 'var(--radius-md)', border: 'none', color: '#fff', cursor: 'pointer' }}>
          <Upload size={15} /> Upload Files
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        {[
          { label: 'Total Uploads', value: uploads.length, icon: <FileText size={20} style={{ color: 'var(--color-info)' }} /> },
          { label: 'Completed', value: completedCount, icon: <CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} /> },
          { label: 'Fields Extracted', value: totalFields, icon: <ScanLine size={20} style={{ color: '#fff' }} />, gradient: true },
          { label: processingCount > 0 ? `${processingCount} Processing…` : 'Avg Confidence', value: processingCount > 0 ? '—' : `${avgConf}%`, icon: processingCount > 0 ? <Loader2 size={20} style={{ color: 'var(--color-warning)', animation: 'spin 1s linear infinite' }} /> : <AlertCircle size={20} style={{ color: 'var(--text-secondary)' }} /> },
        ].map((s) => (
          <div key={s.label} className={s.gradient ? 'card gradient-bg' : 'card'} style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 500, color: s.gradient ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</span>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: s.gradient ? 'rgba(255,255,255,0.2)' : 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
            </div>
            <span style={{ fontSize: '1.625rem', fontWeight: 700, color: s.gradient ? '#fff' : 'var(--text-primary)' }}>{loadingHistory ? '…' : s.value}</span>
          </div>
        ))}
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{ border: `2px dashed ${isDragging ? 'var(--color-primary)' : 'var(--border-hover)'}`, borderRadius: 'var(--radius-xl)', background: isDragging ? 'rgba(var(--color-primary-rgb,99,102,241),0.05)' : 'var(--bg-surface)', padding: 'var(--space-10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' }}>
        <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf" style={{ display: 'none' }} onChange={handleFileInput} />
        <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-xl)', background: isDragging ? 'var(--color-primary)' : 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
          <CloudUpload size={28} style={{ color: isDragging ? '#fff' : 'var(--text-tertiary)' }} />
        </div>
        <div>
          <p style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 4 }}>{isDragging ? 'Drop to upload & process' : 'Drag & drop files here'}</p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Supports PDF, JPG, PNG · Max 15 MB per file</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
          {[{ icon: <FileText size={14} />, label: 'PDF Invoices', color: 'var(--color-error)' }, { icon: <ImageIcon size={14} />, label: 'Scanned Images', color: 'var(--color-info)' }, { icon: <ScanLine size={14} />, label: 'Auto OCR Extraction', color: 'var(--color-success)' }].map(chip => (
            <span key={chip.label} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 12px', borderRadius: 'var(--radius-full)', background: 'var(--bg-primary)', border: '1px solid var(--border-default)', fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              <span style={{ color: chip.color }}>{chip.icon}</span> {chip.label}
            </span>
          ))}
        </div>
      </div>

      {/* Uploads table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Upload History</h2>
          {processingCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--color-warning)', fontWeight: 500 }}>
              <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> {processingCount} file{processingCount > 1 ? 's' : ''} processing…
            </span>
          )}
        </div>
        {loadingHistory ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>Loading uploads…</div>
        ) : uploads.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>
            <FileSearch size={40} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
            <p style={{ fontWeight: 500 }}>No uploads yet</p>
            <p style={{ fontSize: '0.8125rem', marginTop: 4 }}>Drop files above to start extracting data</p>
          </div>
        ) : (
          <div>
            {uploads.map((rec, idx) => (
              <div key={rec.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-5)', borderBottom: idx < uploads.length - 1 ? '1px solid var(--border-default)' : 'none', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-primary)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border-default)' }}>
                  {rec.status === 'processing' ? <Loader2 size={18} style={{ color: 'var(--color-warning)', animation: 'spin 1s linear infinite' }} /> : rec.file_type?.startsWith('image') ? <ImageIcon size={18} style={{ color: 'var(--color-info)' }} /> : <FileText size={18} style={{ color: 'var(--color-error)' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.file_name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>{rec.file_size} · {new Date(rec.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                {rec.status === 'completed' && (
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>{rec.fields_count} fields</p>
                    <p style={{ fontSize: '0.75rem', color: confColor(rec.confidence), fontWeight: 600 }}>{rec.confidence}% conf</p>
                  </div>
                )}
                {(rec as any).accepted === true && <Badge variant="success" dot>Inserted</Badge>}
                {(rec as any).accepted === false && <Badge variant="error" dot>Rejected</Badge>}
                {(rec as any).accepted == null && (
                  <Badge variant={rec.status === 'completed' ? 'success' : rec.status === 'processing' ? 'warning' : 'error'} dot>
                    {rec.status === 'completed' ? 'Done' : rec.status === 'processing' ? 'Processing' : 'Failed'}
                  </Badge>
                )}
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  {rec.status === 'completed' && (
                    <button title="View extracted data" onClick={() => { setViewRecord(rec); setExpandText(false); }} style={{ padding: 6, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}>
                      <Eye size={15} />
                    </button>
                  )}
                  <button title="Delete" onClick={() => setDeleteTarget(rec)} style={{ padding: 6, borderRadius: 'var(--radius-sm)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-active)'; e.currentTarget.style.color = 'var(--color-error)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}>
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Spin keyframes */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
