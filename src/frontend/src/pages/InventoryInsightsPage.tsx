import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { TrendingUp, AlertTriangle, Package } from 'lucide-react';

export default function InventoryInsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventory Insights</h1>
        <p className="text-muted-foreground">AI-powered inventory predictions and recommendations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fast Moving</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Products selling quickly</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock-out Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Products running low</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dead Stock</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Not selling</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How Predictions Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <h3 className="font-medium mb-2">Moving Average Sales Rate</h3>
            <p className="text-muted-foreground">
              Calculates average daily sales over the last 7, 14, or 30 days to predict future demand.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Stock Velocity</h3>
            <p className="text-muted-foreground">
              Measures how quickly products are sold (units per day) to identify fast and slow movers.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Stock-out Prediction</h3>
            <p className="text-muted-foreground">
              Estimates when products will run out based on current stock and sales velocity.
              Formula: Days Remaining = Current Stock ÷ Average Daily Sales
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Reorder Quantity</h3>
            <p className="text-muted-foreground">
              Suggests optimal reorder quantity using: (Avg Daily Sales × Lead Time) + Safety Stock − Current Stock
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Dead Stock Detection</h3>
            <p className="text-muted-foreground">
              Flags products with no sales in the last 30 days and inventory age greater than 60 days.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
