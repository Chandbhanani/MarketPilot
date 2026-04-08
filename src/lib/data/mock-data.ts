
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// --- Orders ---
export interface Order {
  id: string;
  retailer: string;
  date: string;
  items: number;
  amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

export const orders: Order[] = [
  { id: 'ORD-8291', retailer: 'Modern Retailers', date: '2024-03-12', items: 12, amount: 45200, status: 'delivered' },
  { id: 'ORD-8292', retailer: 'City Supermarket', date: '2024-03-12', items: 45, amount: 125000, status: 'shipped' },
  { id: 'ORD-8293', retailer: 'Green Groceries', date: '2024-03-11', items: 8, amount: 8400, status: 'processing' },
  { id: 'ORD-8294', retailer: 'Apex Solutions', date: '2024-03-11', items: 23, amount: 62000, status: 'pending' },
  { id: 'ORD-8295', retailer: 'Daily Needs', date: '2024-03-10', items: 15, amount: 18900, status: 'delivered' },
];

// --- Invoices ---
export interface Invoice {
  id: string;
  orderId: string;
  retailer: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
}

export const invoices: Invoice[] = [
  { id: 'INV-1001', orderId: 'ORD-8291', retailer: 'Modern Retailers', date: '2024-03-12', dueDate: '2024-03-26', amount: 45200, status: 'paid' },
  { id: 'INV-1002', orderId: 'ORD-8292', retailer: 'City Supermarket', date: '2024-03-12', dueDate: '2024-03-26', amount: 125000, status: 'unpaid' },
  { id: 'INV-1003', orderId: 'ORD-8295', retailer: 'Daily Needs', date: '2024-03-10', dueDate: '2024-03-24', amount: 18900, status: 'overdue' },
];

// --- Payments ---
export interface Payment {
  id: string;
  invoiceId: string;
  retailer: string;
  date: string;
  amount: number;
  method: 'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque';
  status: 'completed' | 'pending' | 'failed';
}

export const payments: Payment[] = [
  { id: 'PAY-501', invoiceId: 'INV-1001', retailer: 'Modern Retailers', date: '2024-03-12', amount: 45200, method: 'UPI', status: 'completed' },
  { id: 'PAY-502', invoiceId: 'INV-998', retailer: 'Apex Solutions', date: '2024-03-11', amount: 15000, method: 'Bank Transfer', status: 'completed' },
];

// --- Schemes ---
export interface Scheme {
  id: string;
  name: string;
  type: 'discount' | 'buy-get' | 'cashback';
  description: string;
  validity: string;
  status: 'active' | 'scheduled' | 'expired';
}

export const schemes: Scheme[] = [
  { id: 'SCH-001', name: 'Summer Splurge', type: 'discount', description: '15% Off on all beverages', validity: '2024-04-30', status: 'active' },
  { id: 'SCH-002', name: 'Bulk Buy Bonus', type: 'buy-get', description: 'Buy 10 Get 1 Free on snacks', validity: '2024-03-31', status: 'active' },
  { id: 'SCH-003', name: 'Festival Offer', type: 'cashback', description: '₹500 cashback on orders above ₹10k', validity: '2024-04-15', status: 'scheduled' },
];

// --- Purchasing ---
export interface PurchaseOrder {
  id: string;
  supplier: string;
  date: string;
  totalItems: number;
  totalAmount: number;
  status: 'ordered' | 'received' | 'partially-received' | 'cancelled';
}

export const purchaseOrders: PurchaseOrder[] = [
  { id: 'PO-701', supplier: 'PepsiCo India', date: '2024-03-10', totalItems: 120, totalAmount: 85000, status: 'received' },
  { id: 'PO-702', supplier: 'Hindustan Unilever', date: '2024-03-12', totalItems: 85, totalAmount: 142000, status: 'ordered' },
];

// --- Reports ---
export const reportStats = {
  totalRevenue: 4580000,
  growth: 12.5,
  avgOrderValue: 12450,
  activeRetailers: 142,
  topCategory: 'Beverages',
};
