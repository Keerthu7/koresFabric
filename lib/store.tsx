"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import {
  Product,
  Sale,
  StockEntry,
  initialProducts,
  initialSales,
  initialStockEntries,
} from "./mockData";

interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  lowStockItems: Product[];
  todaysSales: number;
  stockValue: number;
}

interface InventoryContextType {
  // Auth
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // State
  products: Product[];
  sales: Sale[];
  stockEntries: StockEntry[];

  // Product operations
  addProduct: (product: Product) => void;
  editProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;

  // Sales operations
  addSale: (sale: Sale) => void;

  // Stock operations
  addStockEntry: (entry: StockEntry) => void;

  // Stats
  stats: DashboardStats;
}

const InventoryContext = createContext<InventoryContextType | undefined>(
  undefined
);

export function InventoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [sales, setSales] = useState<Sale[]>(initialSales);
  const [stockEntries, setStockEntries] =
    useState<StockEntry[]>(initialStockEntries);
  const [isHydrated, setIsHydrated] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedProducts = localStorage.getItem('inventory_products');
        const savedSales = localStorage.getItem('inventory_sales');
        const savedStockEntries = localStorage.getItem('inventory_stock_entries');
        
        if (savedProducts) setProducts(JSON.parse(savedProducts));
        if (savedSales) setSales(JSON.parse(savedSales));
        if (savedStockEntries) setStockEntries(JSON.parse(savedStockEntries));
      } catch (error) {
        console.error('[v0] Error loading from localStorage:', error);
      }
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem('inventory_products', JSON.stringify(products));
    }
  }, [products, isHydrated]);

  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem('inventory_sales', JSON.stringify(sales));
    }
  }, [sales, isHydrated]);

  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem('inventory_stock_entries', JSON.stringify(stockEntries));
    }
  }, [stockEntries, isHydrated]);

  const login = useCallback((email: string, password: string): boolean => {
    if (email === "admin@koresfabric.com" && password === "123456") {
      setIsLoggedIn(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
  }, []);

  const addProduct = useCallback((product: Product) => {
    setProducts((prev) => [...prev, product]);
  }, []);

  const editProduct = useCallback((product: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? product : p))
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addSale = useCallback((sale: Sale) => {
    setSales((prev) => [...prev, sale]);
    // Reduce stock
    setProducts((prev) =>
      prev.map((p) =>
        p.id === sale.productId
          ? { ...p, currentStock: Math.max(0, p.currentStock - sale.quantity) }
          : p
      )
    );
  }, []);

  const addStockEntry = useCallback((entry: StockEntry) => {
    setStockEntries((prev) => [...prev, entry]);
    // Increase stock
    setProducts((prev) =>
      prev.map((p) =>
        p.id === entry.productId
          ? { ...p, currentStock: p.currentStock + entry.quantity }
          : p
      )
    );
  }, []);

  // Calculate stats
  const lowStockItems = products.filter(
    (p) => p.currentStock < p.minStockLevel
  );
  const totalStock = products.reduce((sum, p) => sum + p.currentStock, 0);
  const stockValue = products.reduce(
    (sum, p) => sum + p.currentStock * p.unitPrice,
    0
  );

  const today = new Date().toISOString().split("T")[0];
  const todaysSales = sales
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.price * s.quantity, 0);

  const stats: DashboardStats = {
    totalProducts: products.length,
    totalStock,
    lowStockItems,
    todaysSales,
    stockValue,
  };

  const value: InventoryContextType = {
    isLoggedIn,
    login,
    logout,
    products,
    sales,
    stockEntries,
    addProduct,
    editProduct,
    deleteProduct,
    addSale,
    addStockEntry,
    stats,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error("useInventory must be used within an InventoryProvider");
  }
  return context;
}
