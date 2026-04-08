// ─── Inventory Mock Data ───

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  supplier: string;
  purchasePrice: number;
  sellingPrice: number;
  batchNumber: string;
  expiryDate: string;
  currentStock: number;
  minStock: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
  lastUpdated: string;
}

export const categories = [
  'Grocery', 'Snacks', 'Beverages', 'Personal Care', 'Home Care',
  'Dairy', 'Bakery', 'Frozen Foods', 'Baby Care', 'Health & Wellness',
];

export const suppliers = [
  'Hindustan Unilever', 'Procter & Gamble', 'ITC Limited', 'Nestlé India',
  'Britannia Industries', 'Parle Products', 'Dabur India', 'Godrej Consumer',
  'Marico Limited', 'Amul (GCMMF)',
];

export const products: Product[] = [
  {
    id: 'P001', name: 'Tata Salt (1kg)', sku: 'SKU-TS1K', barcode: '8901234567890',
    category: 'Grocery', supplier: 'ITC Limited', purchasePrice: 18, sellingPrice: 24,
    batchNumber: 'BN-2026-001', expiryDate: '2027-06-15', currentStock: 12, minStock: 50,
    status: 'low-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P002', name: 'Parle-G Biscuit (800g)', sku: 'SKU-PG800', barcode: '8901234567891',
    category: 'Snacks', supplier: 'Parle Products', purchasePrice: 48, sellingPrice: 60,
    batchNumber: 'BN-2026-002', expiryDate: '2026-12-10', currentStock: 8, minStock: 40,
    status: 'low-stock', lastUpdated: '2026-03-12',
  },
  {
    id: 'P003', name: 'Surf Excel Easy Wash (1kg)', sku: 'SKU-SE1K', barcode: '8901234567892',
    category: 'Home Care', supplier: 'Hindustan Unilever', purchasePrice: 95, sellingPrice: 120,
    batchNumber: 'BN-2026-003', expiryDate: '2028-01-20', currentStock: 5, minStock: 30,
    status: 'low-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P004', name: 'Colgate MaxFresh (150g)', sku: 'SKU-CM150', barcode: '8901234567893',
    category: 'Personal Care', supplier: 'Procter & Gamble', purchasePrice: 72, sellingPrice: 95,
    batchNumber: 'BN-2026-004', expiryDate: '2027-09-30', currentStock: 15, minStock: 60,
    status: 'low-stock', lastUpdated: '2026-03-11',
  },
  {
    id: 'P005', name: 'Fortune Sunflower Oil (1L)', sku: 'SKU-FO1L', barcode: '8901234567894',
    category: 'Grocery', supplier: 'ITC Limited', purchasePrice: 110, sellingPrice: 145,
    batchNumber: 'BN-2026-005', expiryDate: '2027-03-25', currentStock: 10, minStock: 45,
    status: 'low-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P006', name: 'Britannia Bread (White, 400g)', sku: 'SKU-BB400', barcode: '8901234567895',
    category: 'Bakery', supplier: 'Britannia Industries', purchasePrice: 32, sellingPrice: 42,
    batchNumber: 'BN-2026-006', expiryDate: '2026-03-18', currentStock: 3, minStock: 25,
    status: 'out-of-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P007', name: 'Amul Butter (500g)', sku: 'SKU-AB500', barcode: '8901234567896',
    category: 'Dairy', supplier: 'Amul (GCMMF)', purchasePrice: 230, sellingPrice: 275,
    batchNumber: 'BN-2026-007', expiryDate: '2026-06-10', currentStock: 7, minStock: 35,
    status: 'low-stock', lastUpdated: '2026-03-12',
  },
  {
    id: 'P008', name: 'Maggi 2-Min Noodles (12pk)', sku: 'SKU-MN12', barcode: '8901234567897',
    category: 'Snacks', supplier: 'Nestlé India', purchasePrice: 120, sellingPrice: 156,
    batchNumber: 'BN-2026-008', expiryDate: '2027-02-28', currentStock: 6, minStock: 50,
    status: 'low-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P009', name: 'Dove Shampoo (340ml)', sku: 'SKU-DS340', barcode: '8901234567898',
    category: 'Personal Care', supplier: 'Hindustan Unilever', purchasePrice: 180, sellingPrice: 225,
    batchNumber: 'BN-2026-009', expiryDate: '2028-04-15', currentStock: 45, minStock: 30,
    status: 'in-stock', lastUpdated: '2026-03-10',
  },
  {
    id: 'P010', name: 'Red Label Tea (500g)', sku: 'SKU-RLT500', barcode: '8901234567899',
    category: 'Beverages', supplier: 'Hindustan Unilever', purchasePrice: 155, sellingPrice: 200,
    batchNumber: 'BN-2026-010', expiryDate: '2027-11-20', currentStock: 68, minStock: 40,
    status: 'in-stock', lastUpdated: '2026-03-09',
  },
  {
    id: 'P011', name: 'Vim Dishwash Bar (300g)', sku: 'SKU-VDB300', barcode: '8901234567900',
    category: 'Home Care', supplier: 'Hindustan Unilever', purchasePrice: 22, sellingPrice: 30,
    batchNumber: 'BN-2026-011', expiryDate: '2028-08-01', currentStock: 92, minStock: 50,
    status: 'in-stock', lastUpdated: '2026-03-08',
  },
  {
    id: 'P012', name: 'Coca-Cola (2L)', sku: 'SKU-CC2L', barcode: '8901234567901',
    category: 'Beverages', supplier: 'ITC Limited', purchasePrice: 68, sellingPrice: 85,
    batchNumber: 'BN-2026-012', expiryDate: '2026-09-30', currentStock: 55, minStock: 40,
    status: 'in-stock', lastUpdated: '2026-03-11',
  },
  {
    id: 'P013', name: 'Dabur Honey (500g)', sku: 'SKU-DH500', barcode: '8901234567902',
    category: 'Health & Wellness', supplier: 'Dabur India', purchasePrice: 195, sellingPrice: 250,
    batchNumber: 'BN-2026-013', expiryDate: '2028-02-15', currentStock: 38, minStock: 20,
    status: 'in-stock', lastUpdated: '2026-03-07',
  },
  {
    id: 'P014', name: 'Godrej No.1 Soap (100g x 4)', sku: 'SKU-GN1S4', barcode: '8901234567903',
    category: 'Personal Care', supplier: 'Godrej Consumer', purchasePrice: 85, sellingPrice: 110,
    batchNumber: 'BN-2026-014', expiryDate: '2028-06-01', currentStock: 72, minStock: 40,
    status: 'in-stock', lastUpdated: '2026-03-10',
  },
  {
    id: 'P015', name: 'Parachute Coconut Oil (200ml)', sku: 'SKU-PCO200', barcode: '8901234567904',
    category: 'Personal Care', supplier: 'Marico Limited', purchasePrice: 62, sellingPrice: 80,
    batchNumber: 'BN-2026-015', expiryDate: '2027-12-25', currentStock: 85, minStock: 30,
    status: 'in-stock', lastUpdated: '2026-03-09',
  },
  {
    id: 'P016', name: 'Haldiram Namkeen Mix (400g)', sku: 'SKU-HNM400', barcode: '8901234567905',
    category: 'Snacks', supplier: 'ITC Limited', purchasePrice: 88, sellingPrice: 115,
    batchNumber: 'BN-2026-016', expiryDate: '2026-08-15', currentStock: 0, minStock: 25,
    status: 'out-of-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P017', name: 'Dettol Handwash (250ml)', sku: 'SKU-DHW250', barcode: '8901234567906',
    category: 'Personal Care', supplier: 'Procter & Gamble', purchasePrice: 55, sellingPrice: 72,
    batchNumber: 'BN-2026-017', expiryDate: '2028-03-01', currentStock: 42, minStock: 30,
    status: 'in-stock', lastUpdated: '2026-03-11',
  },
  {
    id: 'P018', name: 'Amul Milk (1L) Full Cream', sku: 'SKU-AM1L', barcode: '8901234567907',
    category: 'Dairy', supplier: 'Amul (GCMMF)', purchasePrice: 54, sellingPrice: 66,
    batchNumber: 'BN-2026-018', expiryDate: '2026-03-20', currentStock: 90, minStock: 60,
    status: 'in-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P019', name: 'Pampers Baby Diapers (Medium, 22)', sku: 'SKU-PBD22', barcode: '8901234567908',
    category: 'Baby Care', supplier: 'Procter & Gamble', purchasePrice: 380, sellingPrice: 470,
    batchNumber: 'BN-2026-019', expiryDate: '2028-12-01', currentStock: 18, minStock: 15,
    status: 'in-stock', lastUpdated: '2026-03-10',
  },
  {
    id: 'P020', name: 'McCain French Fries (750g)', sku: 'SKU-MFF750', barcode: '8901234567909',
    category: 'Frozen Foods', supplier: 'Nestlé India', purchasePrice: 145, sellingPrice: 185,
    batchNumber: 'BN-2026-020', expiryDate: '2026-11-30', currentStock: 22, minStock: 20,
    status: 'in-stock', lastUpdated: '2026-03-12',
  },
  {
    id: 'P021', name: 'Lipton Green Tea (25 bags)', sku: 'SKU-LGT25', barcode: '8901234567910',
    category: 'Beverages', supplier: 'Hindustan Unilever', purchasePrice: 105, sellingPrice: 140,
    batchNumber: 'BN-2026-021', expiryDate: '2027-07-01', currentStock: 60, minStock: 25,
    status: 'in-stock', lastUpdated: '2026-03-08',
  },
  {
    id: 'P022', name: 'Harpic Power Plus (500ml)', sku: 'SKU-HPP500', barcode: '8901234567911',
    category: 'Home Care', supplier: 'Procter & Gamble', purchasePrice: 75, sellingPrice: 99,
    batchNumber: 'BN-2026-022', expiryDate: '2028-05-15', currentStock: 48, minStock: 30,
    status: 'in-stock', lastUpdated: '2026-03-09',
  },
  {
    id: 'P023', name: 'Cadbury Dairy Milk (110g)', sku: 'SKU-CDM110', barcode: '8901234567912',
    category: 'Snacks', supplier: 'ITC Limited', purchasePrice: 68, sellingPrice: 90,
    batchNumber: 'BN-2026-023', expiryDate: '2026-10-15', currentStock: 75, minStock: 40,
    status: 'in-stock', lastUpdated: '2026-03-11',
  },
  {
    id: 'P024', name: 'Whisper Ultra (8 pads)', sku: 'SKU-WU8', barcode: '8901234567913',
    category: 'Personal Care', supplier: 'Procter & Gamble', purchasePrice: 42, sellingPrice: 56,
    batchNumber: 'BN-2026-024', expiryDate: '2028-09-01', currentStock: 55, minStock: 30,
    status: 'in-stock', lastUpdated: '2026-03-10',
  },
  {
    id: 'P025', name: 'Aashirvaad Atta (5kg)', sku: 'SKU-AA5K', barcode: '8901234567914',
    category: 'Grocery', supplier: 'ITC Limited', purchasePrice: 210, sellingPrice: 268,
    batchNumber: 'BN-2026-025', expiryDate: '2026-09-01', currentStock: 35, minStock: 25,
    status: 'in-stock', lastUpdated: '2026-03-12',
  },
  {
    id: 'P026', name: 'Bournvita (500g)', sku: 'SKU-BV500', barcode: '8901234567915',
    category: 'Beverages', supplier: 'ITC Limited', purchasePrice: 185, sellingPrice: 235,
    batchNumber: 'BN-2026-026', expiryDate: '2027-04-01', currentStock: 28, minStock: 20,
    status: 'in-stock', lastUpdated: '2026-03-09',
  },
  {
    id: 'P027', name: 'Nivea Body Lotion (200ml)', sku: 'SKU-NBL200', barcode: '8901234567916',
    category: 'Personal Care', supplier: 'Hindustan Unilever', purchasePrice: 140, sellingPrice: 180,
    batchNumber: 'BN-2026-027', expiryDate: '2027-08-20', currentStock: 0, minStock: 20,
    status: 'out-of-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P028', name: 'Mother Dairy Dahi (400g)', sku: 'SKU-MDD400', barcode: '8901234567917',
    category: 'Dairy', supplier: 'Amul (GCMMF)', purchasePrice: 30, sellingPrice: 40,
    batchNumber: 'BN-2026-028', expiryDate: '2026-03-20', currentStock: 50, minStock: 40,
    status: 'in-stock', lastUpdated: '2026-03-13',
  },
  {
    id: 'P029', name: 'Eno Fruit Salt (5g x 30)', sku: 'SKU-EFS30', barcode: '8901234567918',
    category: 'Health & Wellness', supplier: 'Procter & Gamble', purchasePrice: 82, sellingPrice: 108,
    batchNumber: 'BN-2026-029', expiryDate: '2027-10-01', currentStock: 65, minStock: 35,
    status: 'in-stock', lastUpdated: '2026-03-07',
  },
  {
    id: 'P030', name: 'Lizol Floor Cleaner (975ml)', sku: 'SKU-LFC975', barcode: '8901234567919',
    category: 'Home Care', supplier: 'Procter & Gamble', purchasePrice: 130, sellingPrice: 168,
    batchNumber: 'BN-2026-030', expiryDate: '2028-07-01', currentStock: 34, minStock: 25,
    status: 'in-stock', lastUpdated: '2026-03-10',
  },
];

// ─── Utilities ───
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getStockStatus(current: number, min: number): Product['status'] {
  if (current === 0) return 'out-of-stock';
  if (current < min) return 'low-stock';
  return 'in-stock';
}

export const inventoryInsights = {
  lowStockCount: products.filter((p) => p.status === 'low-stock').length,
  outOfStockCount: products.filter((p) => p.status === 'out-of-stock').length,
  inStockCount: products.filter((p) => p.status === 'in-stock').length,
  totalValue: products.reduce((sum, p) => sum + p.sellingPrice * p.currentStock, 0),
  expiringThisMonth: products.filter((p) => {
    const expiry = new Date(p.expiryDate);
    const now = new Date('2026-03-13');
    const diff = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 30 && diff >= 0;
  }).length,
};
