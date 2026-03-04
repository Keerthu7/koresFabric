// Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  gstPercentage: number;
  currentStock: number;
  unitPrice: number;
  minStockLevel: number;
}

export interface StockEntry {
  id: string;
  productId: string;
  quantity: number;
  supplier: string;
  date: string;
}

export interface Sale {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  date: string;
}

// Initial Products
export const initialProducts: Product[] = [
  {
    id: "1",
    name: "Cotton Fabric",
    sku: "COT001",
    category: "Natural Fibers",
    gstPercentage: 5,
    currentStock: 150,
    unitPrice: 250,
    minStockLevel: 20,
  },
  {
    id: "2",
    name: "Silk Blend",
    sku: "SLK001",
    category: "Premium",
    gstPercentage: 12,
    currentStock: 45,
    unitPrice: 850,
    minStockLevel: 10,
  },
  {
    id: "3",
    name: "Polyester",
    sku: "POL001",
    category: "Synthetic",
    gstPercentage: 5,
    currentStock: 8,
    unitPrice: 150,
    minStockLevel: 15,
  },
  {
    id: "4",
    name: "Linen",
    sku: "LIN001",
    category: "Natural Fibers",
    gstPercentage: 5,
    currentStock: 75,
    unitPrice: 450,
    minStockLevel: 15,
  },
  {
    id: "5",
    name: "Wool",
    sku: "WOL001",
    category: "Premium",
    gstPercentage: 12,
    currentStock: 30,
    unitPrice: 650,
    minStockLevel: 10,
  },
];

// Initial Stock Entries
export const initialStockEntries: StockEntry[] = [
  {
    id: "se1",
    productId: "1",
    quantity: 100,
    supplier: "ABC Textile Mills",
    date: "2024-02-25",
  },
  {
    id: "se2",
    productId: "2",
    quantity: 30,
    supplier: "Premium Silks Ltd",
    date: "2024-02-20",
  },
  {
    id: "se3",
    productId: "4",
    quantity: 50,
    supplier: "Natural Fibers Co",
    date: "2024-02-18",
  },
];

// Initial Sales
export const initialSales: Sale[] = [
  {
    id: "s1",
    productId: "1",
    quantity: 25,
    price: 250,
    date: "2024-02-28",
  },
  {
    id: "s2",
    productId: "2",
    quantity: 5,
    price: 850,
    date: "2024-02-27",
  },
  {
    id: "s3",
    productId: "4",
    quantity: 15,
    price: 450,
    date: "2024-02-26",
  },
  {
    id: "s4",
    productId: "5",
    quantity: 8,
    price: 650,
    date: "2024-02-25",
  },
];

// Helper functions
export const getTotalProducts = (products: Product[]) => products.length;

export const getTotalStock = (products: Product[]) =>
  products.reduce((sum, p) => sum + p.currentStock, 0);

export const getLowStockItems = (products: Product[]) =>
  products.filter((p) => p.currentStock < p.minStockLevel);

export const getTodaysSalesTotal = (sales: Sale[]) => {
  const today = new Date().toISOString().split("T")[0];
  return sales
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.price * s.quantity, 0);
};

export const getStockValue = (products: Product[]) =>
  products.reduce((sum, p) => sum + p.currentStock * p.unitPrice, 0);

export const getProductById = (products: Product[], id: string) =>
  products.find((p) => p.id === id);

export const getMonthlySalesData = (sales: Sale[], products: Product[]) => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const data = months.map((month) => ({
    month,
    sales: 0,
  }));

  sales.forEach((sale) => {
    const monthIndex = parseInt(sale.date.split("-")[1]) - 1;
    if (monthIndex >= 0 && monthIndex < 6) {
      data[monthIndex].sales += sale.price * sale.quantity;
    }
  });

  return data;
};
