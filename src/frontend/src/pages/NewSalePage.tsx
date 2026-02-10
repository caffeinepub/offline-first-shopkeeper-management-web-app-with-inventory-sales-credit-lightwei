import { useState } from 'react';
import { useGetCategories, useGetProductsByCategory, useRecordSale, useCreateCustomer, useAllProducts } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Loader2, ShoppingCart } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { PaymentMode } from '../backend';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';

interface LineItem {
  productId: bigint;
  productName: string;
  quantity: number;
  unitPrice: bigint;
  total: bigint;
}

export default function NewSalePage() {
  const navigate = useNavigate();
  const { data: categories = [] } = useGetCategories();
  const [selectedCategoryId, setSelectedCategoryId] = useState<bigint | null>(null);
  const { data: products = [] } = useGetProductsByCategory(selectedCategoryId);
  const { data: allProducts = [] } = useAllProducts();
  const recordSale = useRecordSale();
  const createCustomer = useCreateCustomer();

  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'credit'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);

  const addLineItem = () => {
    if (!selectedProductId || !quantity || Number(quantity) <= 0) return;

    const product = allProducts.find(p => p.id.toString() === selectedProductId);
    if (!product) return;

    if (Number(product.stockQuantity) < Number(quantity)) {
      toast.error('Insufficient stock available');
      return;
    }

    const existingIndex = lineItems.findIndex(item => item.productId.toString() === selectedProductId);
    if (existingIndex >= 0) {
      const updated = [...lineItems];
      updated[existingIndex].quantity += Number(quantity);
      updated[existingIndex].total = BigInt(updated[existingIndex].quantity) * updated[existingIndex].unitPrice;
      setLineItems(updated);
    } else {
      const newItem: LineItem = {
        productId: product.id,
        productName: product.name,
        quantity: Number(quantity),
        unitPrice: product.sellingPrice,
        total: BigInt(quantity) * product.sellingPrice,
      };
      setLineItems([...lineItems, newItem]);
    }

    setSelectedProductId('');
    setQuantity('1');
  };

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const totalAmount = lineItems.reduce((sum, item) => sum + Number(item.total), 0);

  const handleSubmit = async () => {
    if (lineItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    if (paymentMode === 'credit') {
      setShowCustomerDialog(true);
      return;
    }

    await submitSale(null);
  };

  const submitSale = async (customerId: bigint | null) => {
    const items: Array<[bigint, bigint]> = lineItems.map(item => [item.productId, BigInt(item.quantity)]);
    
    let mode: PaymentMode;
    if (paymentMode === 'cash') mode = PaymentMode.cash;
    else if (paymentMode === 'upi') mode = PaymentMode.upi;
    else mode = PaymentMode.credit;

    await recordSale.mutateAsync({
      items,
      paymentMode: mode,
      customerId,
    });

    setLineItems([]);
    setPaymentMode('cash');
    toast.success('Sale recorded successfully');
    navigate({ to: '/' });
  };

  const handleCreateCustomerAndSale = async () => {
    if (!customerName.trim()) {
      toast.error('Please enter customer name');
      return;
    }

    const customerId = await createCustomer.mutateAsync({
      name: customerName.trim(),
      phone: customerPhone.trim() || null,
    });

    await submitSale(customerId);
    setShowCustomerDialog(false);
    setCustomerName('');
    setCustomerPhone('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Sale</h1>
        <p className="text-muted-foreground">Record a new transaction</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={selectedCategoryId?.toString() || ''} onValueChange={(value) => setSelectedCategoryId(BigInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id.toString()} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedCategoryId && (
              <>
                <div className="space-y-2">
                  <Label>Product</Label>
                  <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id.toString()} value={product.id.toString()}>
                          {product.name} - ₹{product.sellingPrice.toString()} (Stock: {product.stockQuantity.toString()})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>

                <Button onClick={addLineItem} className="w-full" disabled={!selectedProductId || !quantity || Number(quantity) <= 0}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Sale
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Sale Summary</span>
              <ShoppingCart className="h-5 w-5" />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {lineItems.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No items added yet</p>
            ) : (
              <>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {lineItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} × ₹{item.unitPrice.toString()} = ₹{item.total.toString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeLineItem(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t space-y-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>₹{totalAmount}</span>
                  </div>

                  <div className="space-y-2">
                    <Label>Payment Mode</Label>
                    <RadioGroup value={paymentMode} onValueChange={(value: any) => setPaymentMode(value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cash" id="cash" />
                        <Label htmlFor="cash" className="font-normal cursor-pointer">Cash</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="upi" id="upi" />
                        <Label htmlFor="upi" className="font-normal cursor-pointer">UPI</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="credit" id="credit" />
                        <Label htmlFor="credit" className="font-normal cursor-pointer">Credit (Udhaar)</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <Button onClick={handleSubmit} className="w-full" disabled={recordSale.isPending}>
                    {recordSale.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Recording...
                      </>
                    ) : (
                      'Complete Sale'
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>
              Enter customer information for credit sale
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name *</Label>
              <Input
                id="customerName"
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Phone Number (Optional)</Label>
              <Input
                id="customerPhone"
                placeholder="Enter phone number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
            <div className="p-3 rounded-lg bg-muted text-sm">
              <p className="font-medium">Credit Amount: ₹{totalAmount}</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCustomerDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCustomerAndSale} disabled={!customerName.trim() || createCustomer.isPending || recordSale.isPending}>
              {(createCustomer.isPending || recordSale.isPending) ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Complete Sale'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
