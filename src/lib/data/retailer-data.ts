// ─── Retailer Mock Data ───

export interface Retailer {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  gstNumber: string;
  creditLimit: number;
  outstandingBalance: number;
  totalPurchases: number;
  totalOrders: number;
  avgOrderValue: number;
  lastOrderDate: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'blocked';
  paymentBehavior: 'excellent' | 'good' | 'average' | 'poor';
}

export interface RetailerOrder {
  id: string;
  date: string;
  amount: number;
  items: number;
  status: 'pending' | 'confirmed' | 'packed' | 'dispatched' | 'delivered' | 'cancelled';
}

export interface RetailerPayment {
  id: string;
  date: string;
  amount: number;
  method: string;
  reference: string;
}

export const retailers: Retailer[] = [
  {
    id: 'R001', businessName: 'Sharma Traders', ownerName: 'Rajesh Sharma', phone: '+91 98765 43210',
    email: 'rajesh@sharmatraders.in', address: '45 MG Road, Sector 12', city: 'Delhi',
    gstNumber: '07AABCS1234A1Z5', creditLimit: 500000, outstandingBalance: 125000,
    totalPurchases: 985000, totalOrders: 86, avgOrderValue: 11453, lastOrderDate: '2026-03-13',
    joinDate: '2024-06-15', status: 'active', paymentBehavior: 'excellent',
  },
  {
    id: 'R002', businessName: 'Gupta General Store', ownerName: 'Priya Gupta', phone: '+91 98765 43211',
    email: 'priya@guptastore.com', address: '12 Gandhi Nagar, Block B', city: 'Mumbai',
    gstNumber: '27AABCG5678B2Z3', creditLimit: 300000, outstandingBalance: 82000,
    totalPurchases: 842000, totalOrders: 74, avgOrderValue: 11378, lastOrderDate: '2026-03-12',
    joinDate: '2024-08-22', status: 'active', paymentBehavior: 'good',
  },
  {
    id: 'R003', businessName: 'Patel Mart', ownerName: 'Vikram Patel', phone: '+91 98765 43212',
    email: 'vikram@patelmart.in', address: '78 Station Road, Near Bus Stand', city: 'Ahmedabad',
    gstNumber: '24AABCP9012C3Z1', creditLimit: 400000, outstandingBalance: 195000,
    totalPurchases: 756000, totalOrders: 68, avgOrderValue: 11118, lastOrderDate: '2026-03-11',
    joinDate: '2024-05-10', status: 'active', paymentBehavior: 'average',
  },
  {
    id: 'R004', businessName: 'Singh Retail Hub', ownerName: 'Harpreet Singh', phone: '+91 98765 43213',
    email: 'harpreet@singhretail.com', address: '23 Mall Road, Civil Lines', city: 'Chandigarh',
    gstNumber: '04AABCS3456D4Z9', creditLimit: 350000, outstandingBalance: 45000,
    totalPurchases: 654000, totalOrders: 58, avgOrderValue: 11276, lastOrderDate: '2026-03-10',
    joinDate: '2024-09-01', status: 'active', paymentBehavior: 'excellent',
  },
  {
    id: 'R005', businessName: 'Verma & Sons', ownerName: 'Anil Verma', phone: '+91 98765 43214',
    email: 'anil@vermasons.in', address: '56 Nehru Place, Block C', city: 'Delhi',
    gstNumber: '07AABCV7890E5Z7', creditLimit: 250000, outstandingBalance: 178000,
    totalPurchases: 598000, totalOrders: 52, avgOrderValue: 11500, lastOrderDate: '2026-03-09',
    joinDate: '2024-07-18', status: 'active', paymentBehavior: 'poor',
  },
  {
    id: 'R006', businessName: 'Joshi Provisions', ownerName: 'Meena Joshi', phone: '+91 98765 43215',
    email: 'meena@joshiprov.com', address: '89 Link Road, Andheri West', city: 'Mumbai',
    gstNumber: '27AABCJ2345F6Z5', creditLimit: 200000, outstandingBalance: 32000,
    totalPurchases: 445000, totalOrders: 42, avgOrderValue: 10595, lastOrderDate: '2026-03-08',
    joinDate: '2025-01-05', status: 'active', paymentBehavior: 'good',
  },
  {
    id: 'R007', businessName: 'Kumar Enterprises', ownerName: 'Suresh Kumar', phone: '+91 98765 43216',
    email: 'suresh@kumarent.in', address: '34 Industrial Area, Phase 2', city: 'Pune',
    gstNumber: '27AABCK6789G7Z3', creditLimit: 450000, outstandingBalance: 210000,
    totalPurchases: 720000, totalOrders: 64, avgOrderValue: 11250, lastOrderDate: '2026-03-07',
    joinDate: '2024-04-20', status: 'active', paymentBehavior: 'average',
  },
  {
    id: 'R008', businessName: 'Reddy Supermarket', ownerName: 'Lakshmi Reddy', phone: '+91 98765 43217',
    email: 'lakshmi@reddysuper.com', address: '67 Banjara Hills, Road No. 10', city: 'Hyderabad',
    gstNumber: '36AABCR1234H8Z1', creditLimit: 600000, outstandingBalance: 95000,
    totalPurchases: 1120000, totalOrders: 96, avgOrderValue: 11667, lastOrderDate: '2026-03-13',
    joinDate: '2024-03-01', status: 'active', paymentBehavior: 'excellent',
  },
  {
    id: 'R009', businessName: 'Nair Grocery', ownerName: 'Madhav Nair', phone: '+91 98765 43218',
    email: 'madhav@nairgrocery.in', address: '12 MG Road, Ernakulam', city: 'Kochi',
    gstNumber: '32AABCN5678I9Z9', creditLimit: 150000, outstandingBalance: 0,
    totalPurchases: 280000, totalOrders: 28, avgOrderValue: 10000, lastOrderDate: '2026-02-25',
    joinDate: '2025-03-10', status: 'inactive', paymentBehavior: 'good',
  },
  {
    id: 'R010', businessName: 'Das & Brothers', ownerName: 'Arnab Das', phone: '+91 98765 43219',
    email: 'arnab@dasbros.com', address: '45 Park Street, Kolkata', city: 'Kolkata',
    gstNumber: '19AABCD9012J0Z7', creditLimit: 300000, outstandingBalance: 275000,
    totalPurchases: 520000, totalOrders: 46, avgOrderValue: 11304, lastOrderDate: '2026-03-06',
    joinDate: '2024-10-15', status: 'blocked', paymentBehavior: 'poor',
  },
  {
    id: 'R011', businessName: 'Mehta Store', ownerName: 'Kavita Mehta', phone: '+91 98765 43220',
    email: 'kavita@mehtastore.in', address: '21 CG Road, Navrangpura', city: 'Ahmedabad',
    gstNumber: '24AABCM3456K1Z5', creditLimit: 200000, outstandingBalance: 15000,
    totalPurchases: 390000, totalOrders: 38, avgOrderValue: 10263, lastOrderDate: '2026-03-11',
    joinDate: '2025-02-01', status: 'active', paymentBehavior: 'excellent',
  },
  {
    id: 'R012', businessName: 'Iyer Provisions', ownerName: 'Bala Iyer', phone: '+91 98765 43221',
    email: 'bala@iyerprov.com', address: '56 T Nagar, Pondy Bazaar', city: 'Chennai',
    gstNumber: '33AABCI7890L2Z3', creditLimit: 350000, outstandingBalance: 68000,
    totalPurchases: 615000, totalOrders: 55, avgOrderValue: 11182, lastOrderDate: '2026-03-10',
    joinDate: '2024-11-20', status: 'active', paymentBehavior: 'good',
  },
  {
    id: 'R013', businessName: 'Saxena General Store', ownerName: 'Ravi Saxena', phone: '+91 98765 43222',
    email: 'ravi@saxenastore.in', address: '90 Hazratganj, Main Market', city: 'Lucknow',
    gstNumber: '09AABCS2345M3Z1', creditLimit: 250000, outstandingBalance: 110000,
    totalPurchases: 485000, totalOrders: 44, avgOrderValue: 11023, lastOrderDate: '2026-03-09',
    joinDate: '2025-01-15', status: 'active', paymentBehavior: 'average',
  },
  {
    id: 'R014', businessName: 'Banerjee Mart', ownerName: 'Suman Banerjee', phone: '+91 98765 43223',
    email: 'suman@bmart.com', address: '33 Salt Lake, Sector 5', city: 'Kolkata',
    gstNumber: '19AABCB6789N4Z9', creditLimit: 180000, outstandingBalance: 22000,
    totalPurchases: 310000, totalOrders: 32, avgOrderValue: 9688, lastOrderDate: '2026-03-07',
    joinDate: '2025-04-01', status: 'active', paymentBehavior: 'good',
  },
  {
    id: 'R015', businessName: 'Agarwal Wholesale', ownerName: 'Deepak Agarwal', phone: '+91 98765 43224',
    email: 'deepak@agarwalws.in', address: '78 Chandni Chowk, Old Delhi', city: 'Delhi',
    gstNumber: '07AABCA1234O5Z7', creditLimit: 800000, outstandingBalance: 340000,
    totalPurchases: 1850000, totalOrders: 148, avgOrderValue: 12500, lastOrderDate: '2026-03-13',
    joinDate: '2023-12-01', status: 'active', paymentBehavior: 'average',
  },
];

// Sample order history for retailer detail pages
export const sampleRetailerOrders: RetailerOrder[] = [
  { id: 'ORD-2041', date: '2026-03-13', amount: 34500, items: 12, status: 'pending' },
  { id: 'ORD-2035', date: '2026-03-10', amount: 28400, items: 9, status: 'delivered' },
  { id: 'ORD-2028', date: '2026-03-06', amount: 42100, items: 15, status: 'delivered' },
  { id: 'ORD-2019', date: '2026-03-01', amount: 18900, items: 6, status: 'delivered' },
  { id: 'ORD-2011', date: '2026-02-24', amount: 55200, items: 20, status: 'delivered' },
  { id: 'ORD-2003', date: '2026-02-18', amount: 31700, items: 11, status: 'delivered' },
  { id: 'ORD-1995', date: '2026-02-12', amount: 22800, items: 8, status: 'cancelled' },
  { id: 'ORD-1988', date: '2026-02-06', amount: 47600, items: 17, status: 'delivered' },
];

export const sampleRetailerPayments: RetailerPayment[] = [
  { id: 'PAY-501', date: '2026-03-12', amount: 50000, method: 'NEFT', reference: 'NEFT-20260312-001' },
  { id: 'PAY-498', date: '2026-03-05', amount: 35000, method: 'UPI', reference: 'UPI-20260305-003' },
  { id: 'PAY-492', date: '2026-02-26', amount: 80000, method: 'Cheque', reference: 'CHQ-942781' },
  { id: 'PAY-485', date: '2026-02-18', amount: 42000, method: 'NEFT', reference: 'NEFT-20260218-004' },
  { id: 'PAY-478', date: '2026-02-10', amount: 25000, method: 'Cash', reference: 'CASH-20260210' },
];

// Monthly purchase data for charts
export const monthlyPurchaseData = [
  { month: 'Oct', amount: 145000 },
  { month: 'Nov', amount: 168000 },
  { month: 'Dec', amount: 195000 },
  { month: 'Jan', amount: 152000 },
  { month: 'Feb', amount: 178000 },
  { month: 'Mar', amount: 147000 },
];

// ─── Utilities ───
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export const retailerInsights = {
  totalRetailers: retailers.length,
  activeCount: retailers.filter((r) => r.status === 'active').length,
  totalOutstanding: retailers.reduce((s, r) => s + r.outstandingBalance, 0),
  avgOrderValue: Math.round(retailers.reduce((s, r) => s + r.avgOrderValue, 0) / retailers.length),
};
