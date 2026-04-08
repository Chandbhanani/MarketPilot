// ─── Dashboard Mock Data ───

export interface DashboardStats {
  dailyRevenue: number;
  monthlyRevenue: number;
  pendingPayments: number;
  newOrders: number;
  lowStockCount: number;
  activeSchemes: number;
  totalRetailers: number;
  totalProducts: number;
}

export const dashboardStats: DashboardStats = {
  dailyRevenue: 284500,
  monthlyRevenue: 7825000,
  pendingPayments: 1425000,
  newOrders: 24,
  lowStockCount: 8,
  activeSchemes: 5,
  totalRetailers: 142,
  totalProducts: 856,
};

export interface SalesDataPoint {
  date: string;
  sales: number;
  orders: number;
}

export const dailySalesData: SalesDataPoint[] = [
  { date: 'Mar 1', sales: 185000, orders: 18 },
  { date: 'Mar 2', sales: 220000, orders: 22 },
  { date: 'Mar 3', sales: 198000, orders: 16 },
  { date: 'Mar 4', sales: 265000, orders: 28 },
  { date: 'Mar 5', sales: 310000, orders: 32 },
  { date: 'Mar 6', sales: 245000, orders: 24 },
  { date: 'Mar 7', sales: 290000, orders: 30 },
  { date: 'Mar 8', sales: 275000, orders: 26 },
  { date: 'Mar 9', sales: 320000, orders: 34 },
  { date: 'Mar 10', sales: 295000, orders: 29 },
  { date: 'Mar 11', sales: 340000, orders: 36 },
  { date: 'Mar 12', sales: 315000, orders: 31 },
  { date: 'Mar 13', sales: 284500, orders: 24 },
];

export const monthlySalesData: SalesDataPoint[] = [
  { date: 'Sep', sales: 6200000, orders: 520 },
  { date: 'Oct', sales: 6850000, orders: 580 },
  { date: 'Nov', sales: 7100000, orders: 610 },
  { date: 'Dec', sales: 8500000, orders: 720 },
  { date: 'Jan', sales: 7400000, orders: 640 },
  { date: 'Feb', sales: 7200000, orders: 620 },
  { date: 'Mar', sales: 7825000, orders: 650 },
];

export interface RecentOrder {
  id: string;
  retailer: string;
  amount: number;
  items: number;
  status: 'pending' | 'confirmed' | 'packed' | 'dispatched' | 'delivered' | 'cancelled';
  date: string;
}

export const recentOrders: RecentOrder[] = [
  { id: 'ORD-2041', retailer: 'Sharma Traders', amount: 34500, items: 12, status: 'pending', date: '13 Mar 2026' },
  { id: 'ORD-2040', retailer: 'Gupta Store', amount: 18200, items: 6, status: 'confirmed', date: '13 Mar 2026' },
  { id: 'ORD-2039', retailer: 'Patel Mart', amount: 52800, items: 18, status: 'packed', date: '12 Mar 2026' },
  { id: 'ORD-2038', retailer: 'Singh Retail', amount: 27400, items: 9, status: 'dispatched', date: '12 Mar 2026' },
  { id: 'ORD-2037', retailer: 'Verma & Sons', amount: 41200, items: 14, status: 'delivered', date: '11 Mar 2026' },
];

export interface LowStockItem {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  minStock: number;
  category: string;
}

export const lowStockItems: LowStockItem[] = [
  { id: 'P001', name: 'Tata Salt (1kg)', sku: 'SKU-TS1K', currentStock: 12, minStock: 50, category: 'Grocery' },
  { id: 'P002', name: 'Parle-G Biscuit (800g)', sku: 'SKU-PG800', currentStock: 8, minStock: 40, category: 'Snacks' },
  { id: 'P003', name: 'Surf Excel (1kg)', sku: 'SKU-SE1K', currentStock: 5, minStock: 30, category: 'Home Care' },
  { id: 'P004', name: 'Colgate MaxFresh (150g)', sku: 'SKU-CM150', currentStock: 15, minStock: 60, category: 'Personal Care' },
  { id: 'P005', name: 'Fortune Oil (1L)', sku: 'SKU-FO1L', currentStock: 10, minStock: 45, category: 'Grocery' },
  { id: 'P006', name: 'Britannia Bread', sku: 'SKU-BB01', currentStock: 3, minStock: 25, category: 'Bakery' },
  { id: 'P007', name: 'Amul Butter (500g)', sku: 'SKU-AB500', currentStock: 7, minStock: 35, category: 'Dairy' },
  { id: 'P008', name: 'Maggi Noodles (12pk)', sku: 'SKU-MN12', currentStock: 6, minStock: 50, category: 'Snacks' },
];

export interface TopRetailer {
  name: string;
  totalSales: number;
  orders: number;
  trend: number;
}

export const topRetailers: TopRetailer[] = [
  { name: 'Sharma Traders', totalSales: 985000, orders: 86, trend: 12.5 },
  { name: 'Gupta Store', totalSales: 842000, orders: 74, trend: 8.2 },
  { name: 'Patel Mart', totalSales: 756000, orders: 68, trend: -3.1 },
  { name: 'Singh Retail', totalSales: 654000, orders: 58, trend: 5.7 },
  { name: 'Verma & Sons', totalSales: 598000, orders: 52, trend: 15.3 },
];

// ─── Utility ───
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}
