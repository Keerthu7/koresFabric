"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useInventory } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { getMonthlySalesData } from "@/lib/mockData";

export default function ReportsPage() {
  const router = useRouter();
  const { isLoggedIn, products, sales, stats } = useInventory();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push("/");
    }
  }, [isLoggedIn, router]);

  // Monthly sales data for chart
  const monthlySalesData = getMonthlySalesData(sales, products);

  // Top products by sales
  const productSalesMap = new Map<string, number>();
  sales.forEach((sale) => {
    const key = sale.productId;
    productSalesMap.set(
      key,
      (productSalesMap.get(key) || 0) + sale.quantity * sale.price
    );
  });

  const topProducts = Array.from(productSalesMap.entries())
    .map(([productId, total]) => ({
      productId,
      total,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
    .map((item) => ({
      ...item,
      productName: products.find((p) => p.id === item.productId)?.name || "Unknown",
    }));

  const pieChartData = topProducts.map((item) => ({
    name: item.productName,
    value: Math.round(item.total),
  }));

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="mt-2 text-gray-600">
            Analyze sales, inventory, and business performance
          </p>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Sales Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Monthly Sales Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySalesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Products by Sales */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Top Products by Sales</CardTitle>
            </CardHeader>
            <CardContent>
              {topProducts.length > 0 ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ₹${value}`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => `₹${value.toLocaleString()}`}
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.5rem",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-80 items-center justify-center">
                  <p className="text-gray-500">No sales data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sales Summary Table */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Sales Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 hover:bg-transparent">
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Qty Sold</TableHead>
                    <TableHead className="text-right">Avg Price</TableHead>
                    <TableHead className="text-right">Total Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.length > 0 ? (
                    topProducts.map((item) => {
                      const productSales = sales.filter(
                        (s) => s.productId === item.productId
                      );
                      const totalQty = productSales.reduce(
                        (sum, s) => sum + s.quantity,
                        0
                      );
                      const avgPrice =
                        productSales.length > 0
                          ? productSales.reduce(
                              (sum, s) => sum + s.price,
                              0
                            ) / productSales.length
                          : 0;

                      return (
                        <TableRow key={item.productId} className="border-gray-200">
                          <TableCell className="font-medium text-gray-900">
                            {item.productName}
                          </TableCell>
                          <TableCell className="text-right text-gray-600">
                            {totalQty}
                          </TableCell>
                          <TableCell className="text-right text-gray-600">
                            ₹{avgPrice.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-semibold text-blue-600">
                            ₹{item.total.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-8 text-center text-gray-500"
                      >
                        No sales data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Stock Summary Table */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Stock Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 hover:bg-transparent">
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Current Stock</TableHead>
                    <TableHead className="text-right">Min Level</TableHead>
                    <TableHead className="text-right">Stock Value</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => {
                    const stockValue = product.currentStock * product.unitPrice;
                    const isLowStock =
                      product.currentStock < product.minStockLevel;

                    return (
                      <TableRow key={product.id} className="border-gray-200">
                        <TableCell className="font-medium text-gray-900">
                          {product.name}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                              isLowStock
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {product.currentStock}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-gray-600">
                          {product.minStockLevel}
                        </TableCell>
                        <TableCell className="text-right text-gray-900 font-semibold">
                          ₹{stockValue.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              isLowStock
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {isLowStock ? "Low Stock" : "Healthy"}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert Table */}
        {stats.lowStockItems.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="text-amber-900">
                Low Stock Alert Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-amber-100">
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Current Stock</TableHead>
                      <TableHead className="text-right">Min Level</TableHead>
                      <TableHead className="text-right">Shortage</TableHead>
                      <TableHead className="text-right">Est. Value Loss</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.lowStockItems.map((product) => {
                      const shortage = product.minStockLevel - product.currentStock;
                      const valueLoss = shortage * product.unitPrice;

                      return (
                        <TableRow key={product.id} className="border-amber-200">
                          <TableCell className="font-medium text-gray-900">
                            {product.name}
                          </TableCell>
                          <TableCell className="text-right text-red-600 font-semibold">
                            {product.currentStock}
                          </TableCell>
                          <TableCell className="text-right text-gray-600">
                            {product.minStockLevel}
                          </TableCell>
                          <TableCell className="text-right text-red-600 font-semibold">
                            -{shortage}
                          </TableCell>
                          <TableCell className="text-right text-red-600 font-bold">
                            ₹{valueLoss.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
