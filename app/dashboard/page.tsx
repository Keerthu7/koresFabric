"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useInventory } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Boxes,
  Download,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function DashboardPage() {
  const router = useRouter();
  const { isLoggedIn, stats, products, addStockEntry } = useInventory();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push("/");
    }
  }, [isLoggedIn, router]);
  const [isImporting, setIsImporting] = useState(false);

  const handleShopifyImport = async () => {
    setIsImporting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Find a product to reduce stock
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    if (randomProduct) {
      addStockEntry({
        id: `shopify-${Date.now()}`,
        productId: randomProduct.id,
        quantity: 0, // This is a "sale" simulation, we would actually use addSale
        supplier: "Shopify Order Import",
        date: new Date().toISOString().split("T")[0],
      });
    }

    toast.success("Shopify order imported successfully!");
    setIsImporting(false);
  };

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
      iconBg: "bg-blue-100",
    },
    {
      title: "Total Stock Quantity",
      value: stats.totalStock.toLocaleString(),
      icon: Boxes,
      color: "bg-green-50 text-green-600",
      iconBg: "bg-green-100",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockItems.length,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
      iconBg: "bg-amber-100",
      subtext: `${stats.lowStockItems.length} items below minimum`,
    },
    {
      title: "Today's Sales",
      value: `₹${stats.todaysSales.toLocaleString()}`,
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-600",
      iconBg: "bg-purple-100",
    },
    {
      title: "Stock Value",
      value: `₹${(stats.stockValue / 100000).toFixed(2)}L`,
      icon: DollarSign,
      color: "bg-indigo-50 text-indigo-600",
      iconBg: "bg-indigo-100",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back! Here's your inventory overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {statCards.map((card, index) => {
            const IconComponent = card.icon;
            return (
              <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {card.title}
                    </CardTitle>
                    <div className={`${card.iconBg} rounded-lg p-2`}>
                      <IconComponent className={`h-4 w-4 ${card.color.split(" ")[1]}`} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">
                    {card.value}
                  </div>
                  {card.subtext && (
                    <p className="mt-1 text-xs text-gray-500">{card.subtext}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Low Stock Items Section */}
        {stats.lowStockItems.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <AlertTriangle className="h-5 w-5" />
                Low Stock Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {stats.lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-white p-3"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        Current: {item.currentStock} / Minimum: {item.minStockLevel}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-red-600">
                      {item.minStockLevel - item.currentStock} short
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Shopify Integration Demo */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Marketplace Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Shopify Order Sync
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Import orders from your Shopify store (Demo mode)
                </p>
              </div>
              <Button
                onClick={handleShopifyImport}
                disabled={isImporting}
                className="gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Download className="h-4 w-4" />
                {isImporting ? "Importing..." : "Import Order"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
