"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useInventory } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";

export default function SalesPage() {
  const router = useRouter();
  const { isLoggedIn, products, sales, addSale, stats } = useInventory();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push("/");
    }
  }, [isLoggedIn, router]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProduct || !quantity || !price) {
      toast.error("Please fill in all required fields");
      return;
    }

    const qty = parseInt(quantity);
    const selectedProd = products.find((p) => p.id === selectedProduct);

    if (!selectedProd) {
      toast.error("Product not found");
      return;
    }

    if (qty > selectedProd.currentStock) {
      toast.error(
        `Insufficient stock. Available: ${selectedProd.currentStock}`
      );
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newSale = {
      id: `sale-${Date.now()}`,
      productId: selectedProduct,
      quantity: qty,
      price: parseFloat(price),
      date,
    };

    addSale(newSale);
    toast.success("Sale recorded successfully!");

    // Reset form
    setSelectedProduct("");
    setQuantity("");
    setPrice("");
    setDate(new Date().toISOString().split("T")[0]);
    setIsSubmitting(false);
  };

  const selectedProductData = products.find((p) => p.id === selectedProduct);
  const isLowStock =
    selectedProductData &&
    selectedProductData.currentStock < selectedProductData.minStockLevel;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales</h1>
          <p className="mt-2 text-gray-600">
            Record sales transactions and manage inventory deductions
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Form */}
          <Card className="border-0 shadow-sm lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                New Sale
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Product *
                  </label>
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} ({product.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedProductData && (
                  <div className={`rounded-lg p-3 text-sm ${
                    isLowStock
                      ? "bg-red-50"
                      : "bg-green-50"
                  }`}>
                    <p className={isLowStock ? "text-red-600" : "text-green-600"}>
                      Stock Available:{" "}
                    </p>
                    <p className={`text-xl font-bold ${
                      isLowStock
                        ? "text-red-700"
                        : "text-green-600"
                    }`}>
                      {selectedProductData.currentStock} units
                    </p>
                  </div>
                )}

                {isLowStock && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
                    <p className="text-sm text-red-700">
                      Low stock alert! This product is below minimum level.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Quantity *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity sold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Unit Price (₹) *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Enter selling price"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                {quantity && price && (
                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-sm text-gray-600">Total Sale Value:</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₹{(parseInt(quantity || "0") * parseFloat(price || "0")).toLocaleString()}
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  {isSubmitting ? "Recording..." : "Record Sale"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent Sales */}
          <Card className="border-0 shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 hover:bg-transparent">
                      <TableHead>Date</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.length > 0 ? (
                      sales
                        .slice()
                        .reverse()
                        .slice(0, 10)
                        .map((sale) => {
                          const product = products.find(
                            (p) => p.id === sale.productId
                          );
                          const total = sale.quantity * sale.price;
                          return (
                            <TableRow key={sale.id} className="border-gray-200">
                              <TableCell className="font-mono text-sm text-gray-600">
                                {sale.date}
                              </TableCell>
                              <TableCell className="font-medium text-gray-900">
                                {product?.name}
                              </TableCell>
                              <TableCell className="text-right text-gray-600">
                                {sale.quantity}
                              </TableCell>
                              <TableCell className="text-right text-gray-600">
                                ₹{sale.price}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-blue-600">
                                ₹{total.toLocaleString()}
                              </TableCell>
                            </TableRow>
                          );
                        })
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="py-8 text-center text-gray-500"
                        >
                          No sales recorded yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
