import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCategories, useAddStock } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Plus, Loader2, Package, TrendingUp, Calendar } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/badge';
import { useAllProducts } from '../hooks/useQueries';

export default function ProductDetailPage() {
  const { productId } = useParams({ from: '/products/$productId' });
  const navigate = useNavigate();
  const { data: categories = [] } = useGetCategories();
  const { data: allProducts = [], isLoading } = useAllProducts();
  const [addStockOpen, setAddStockOpen] = useState(false);
  const [stockQuantity, setStockQuantity] = useState('');
  const addStock = useAddStock();

  const product = allProducts.find(p => p.id.toString() === productId);
  const category = categories.find(c => c.id === product?.categoryId);

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !stockQuantity || Number(stockQuantity) <= 0) return;

    await addStock.mutateAsync({
      productId: product.id,
      quantity: BigInt(stockQuantity),
    });
    setAddStockOpen(false);
    setStockQuantity('');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate({ to: '/products' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading product details...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate({ to: '/products' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Product not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stockStatus = Number(product.stockQuantity) === 0 ? 'out' : Number(product.stockQuantity) < 10 ? 'low' : 'good';

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/products' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{product.name}</span>
              <Badge variant={stockStatus === 'out' ? 'destructive' : stockStatus === 'low' ? 'outline' : 'secondary'}>
                {stockStatus === 'out' ? 'Out of Stock' : stockStatus === 'low' ? 'Low Stock' : 'In Stock'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category:</span>
                <span className="font-medium">{category?.name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Stock:</span>
                <span className="font-medium">{product.stockQuantity.toString()} units</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Selling Price:</span>
                <span className="font-medium">₹{product.sellingPrice.toString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cost Price:</span>
                <span className="font-medium">₹{product.costPrice.toString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Profit Margin:</span>
                <span className="font-medium text-green-600">
                  ₹{(Number(product.sellingPrice) - Number(product.costPrice)).toString()}
                </span>
              </div>
              {product.supplier && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Supplier:</span>
                  <span className="font-medium">{product.supplier}</span>
                </div>
              )}
            </div>
            <Button onClick={() => setAddStockOpen(true)} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Add Stock
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Inventory Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-2">Stock Velocity</p>
              <p className="text-lg font-medium">Data not available yet</p>
              <p className="text-xs text-muted-foreground mt-1">Record sales to see insights</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-2">Estimated Stock-out</p>
              <p className="text-lg font-medium">-</p>
              <p className="text-xs text-muted-foreground mt-1">Based on sales history</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-2">Suggested Reorder</p>
              <p className="text-lg font-medium">-</p>
              <p className="text-xs text-muted-foreground mt-1">Configure settings for predictions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Purchase History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {product.purchaseDates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No purchase history yet</p>
          ) : (
            <div className="space-y-2">
              {product.purchaseDates.map((date, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded border">
                  <span className="text-sm">Purchase #{index + 1}</span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(Number(date) / 1000000).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={addStockOpen} onOpenChange={setAddStockOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Stock</DialogTitle>
            <DialogDescription>
              Add new stock quantity for {product.name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStock}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity to Add</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  placeholder="Enter quantity"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="p-3 rounded-lg bg-muted text-sm">
                <p className="text-muted-foreground">Current stock: {product.stockQuantity.toString()} units</p>
                {stockQuantity && Number(stockQuantity) > 0 && (
                  <p className="font-medium mt-1">
                    New stock: {(Number(product.stockQuantity) + Number(stockQuantity)).toString()} units
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddStockOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!stockQuantity || Number(stockQuantity) <= 0 || addStock.isPending}>
                {addStock.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Stock'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
