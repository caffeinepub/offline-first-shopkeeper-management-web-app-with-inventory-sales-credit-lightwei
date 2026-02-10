import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useGetCategories, useGetDashboardSalesMetrics } from '../hooks/useQueries';
import { Package, ShoppingCart, Users, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { formatCurrency, formatLastSaleTime } from '../utils/formatters';
import CategoryHourlySalesChart from '../components/dashboard/CategoryHourlySalesChart';

export default function DashboardPage() {
  const { data: categories = [] } = useGetCategories();
  const { data: salesMetrics, isLoading: metricsLoading } = useGetDashboardSalesMetrics();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const selectedCategoryBreakdown = salesMetrics?.categoryBreakdown.find(
    cb => cb.categoryId.toString() === selectedCategoryId
  ) || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your shop operations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Categories</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">Product categories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <div className="text-2xl font-bold">Loading...</div>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {salesMetrics ? formatCurrency(salesMetrics.totalSales) : '₹0'}
                </div>
                <p className="text-xs text-muted-foreground">Total revenue</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Sale</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <div className="text-sm">Loading...</div>
            ) : (
              <>
                <div className="text-sm font-medium">
                  {formatLastSaleTime(salesMetrics?.lastSaleTimestamp)}
                </div>
                <p className="text-xs text-muted-foreground">Most recent transaction</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a href="/sales/new" className="block p-3 rounded-lg border hover:bg-accent transition-colors">
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Record New Sale</div>
                  <div className="text-sm text-muted-foreground">Add a new transaction</div>
                </div>
              </div>
            </a>
            <a href="/products" className="block p-3 rounded-lg border hover:bg-accent transition-colors">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Manage Products</div>
                  <div className="text-sm text-muted-foreground">Add or update inventory</div>
                </div>
              </div>
            </a>
            <a href="/voice" className="block p-3 rounded-lg border hover:bg-accent transition-colors">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium">Voice Command</div>
                  <div className="text-sm text-muted-foreground">Use voice to record sales</div>
                </div>
              </div>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">In Stock</span>
                <Badge variant="secondary">0 items</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Low Stock</span>
                <Badge variant="outline">0 items</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Out of Stock</span>
                <Badge variant="destructive">0 items</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Sales by Hour</CardTitle>
          <div className="mt-4">
            <Select
              value={selectedCategoryId || ''}
              onValueChange={(value) => setSelectedCategoryId(value || null)}
            >
              <SelectTrigger className="w-full md:w-[300px]">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {salesMetrics?.categoryBreakdown.map((cb) => (
                  <SelectItem key={cb.categoryId.toString()} value={cb.categoryId.toString()}>
                    {cb.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {metricsLoading ? (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              Loading chart data...
            </div>
          ) : (
            <CategoryHourlySalesChart categoryBreakdown={selectedCategoryBreakdown} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
