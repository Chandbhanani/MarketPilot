import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dbhiouzomxggnewnnqcw.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiaGlvdXpvbXhnZ25ld25ucWN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2NDg0ODAsImV4cCI6MjA5MTIyNDQ4MH0.afGXtOfu4o2fW6oL9ex1B5l-kvxbEnIdHxnslraaRvM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Database Row Types (matching Supabase schema column names) ───────────────

export interface OrderRow {
  id: string;
  retailer: string;
  retailer_id: string;
  date: string;
  items: number;
  amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}

export interface InvoiceRow {
  id: string;
  order_id: string;
  retailer: string;
  date: string;
  due_date: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
  created_at: string;
}

export interface PaymentRow {
  id: string;
  invoice_id: string;
  retailer: string;
  date: string;
  amount: number;
  method: 'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque';
  status: 'completed' | 'pending' | 'failed';
  created_at: string;
}

export interface SchemeRow {
  id: string;
  name: string;
  type: 'discount' | 'buy-get' | 'cashback';
  description: string;
  validity: string;
  status: 'active' | 'scheduled' | 'expired';
  created_at: string;
}

export interface PurchaseOrderRow {
  id: string;
  supplier: string;
  date: string;
  total_items: number;
  total_amount: number;
  status: 'ordered' | 'received' | 'partially-received' | 'cancelled';
  created_at: string;
}
