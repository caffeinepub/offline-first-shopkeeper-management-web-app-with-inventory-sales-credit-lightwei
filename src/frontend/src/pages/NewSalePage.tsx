import { useState } from 'react';
import { useGetCategories, useGetProductsByCategory, useRecordSale, useCreateCustomer } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Plus, Trash2, Loader2, ShoppingCart } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { PaymentMode } from '../backend';
import { useNavigate } from '@tanstack/react-router';
import { useVoiceAutofill, createAutofillTarget } from '../voice/useVoiceAutofill';
import type { AutofillContext } from '../voice/voiceTypes';

interface LineItem {
  productId: bigint;
  productName: string;
  quantity: number;
  unitPrice: bigint;
  totalPrice: bigint;
  availableStock: bigint;
}

export default function NewSalePage() {
  const navigate = useNavigate();
  const { data: categories = [], isLoading: categoriesLoading } = useGetCategories();
  const [selectedCategoryId, setSelectedCategoryId] = useState<bigint | null>(null);
  const { data: products = [] } = useGetProductsByCategory(selectedCategoryId);
  const recordSale = useRecordSale();
  const createCustomer = useCreateCustomer();

  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.cash);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [createdCustomerId, setCreatedCustomerId] = useState<bigint | null>(null);

  const [userEditedFields, setUserEditedFields] = useState({
    category: false,
    product: false,
    quantity: false,
    paymentMode: false,
    customerName: false,
    customerPhone: false,
  });

  const markFieldEdited = (field: keyof typeof userEditedFields) => {
    setUserEditedFields(prev => ({ ...prev, [field]: true }));
  };

  const handleAddLineItem = () => {
    if (!selectedProductId || !quantity) return;

    const product = products.find(p => p.id.toString() === selectedProductId);
    if (!product) return;

    const qty = parseInt(quantity);
    if (qty <= 0 || qty > Number(product.stockQuantity)) return;

    const existingItem = lineItems.find(item => item.productId === product.id);
    if (existingItem) {
      setLineItems(lineItems.map(item =>
        item.productId === product.id
          ? {
              ...item,
              quantity: item.quantity + qty,
              totalPrice: product.sellingPrice * BigInt(item.quantity + qty),
            }
          : item
      ));
    } else {
      setLineItems([
        ...lineItems,
        {
          productId: product.id,
          productName: product.name,
          quantity: qty,
          unitPrice: product.sellingPrice,
          totalPrice: product.sellingPrice * BigInt(qty),
          availableStock: product.stockQuantity,
        },
      ]);
    }

    setSelectedProductId('');
    setQuantity('');
  };

  const handleRemoveLineItem = (productId: bigint) => {
    setLineItems(lineItems.filter(item => item.productId !== productId));
  };

  const handleSubmitSale = async () => {
    if (lineItems.length === 0) return;

    if (paymentMode === PaymentMode.credit && !createdCustomerId) {
      setCustomerDialogOpen(true);
      return;
    }

    const items: Array<[bigint, bigint]> = lineItems.map(item => [
      item.productId,
      BigInt(item.quantity),
    ]);

    await recordSale.mutateAsync({
      items,
      paymentMode,
      customerId: paymentMode === PaymentMode.credit ? createdCustomerId : null,
    });

    setLineItems([]);
    setSelectedCategoryId(null);
    setSelectedProductId('');
    setQuantity('');
    setPaymentMode(PaymentMode.cash);
    setCreatedCustomerId(null);
    navigate({ to: '/' });
  };

  const handleCreateCustomer = async () => {
    if (!customerName.trim()) return;

    const customerId = await createCustomer.mutateAsync({
      name: customerName.trim(),
      phone: customerPhone.trim() || null,
    });

    setCreatedCustomerId(customerId);
    setCustomerDialogOpen(false);
    setCustomerName('');
    setCustomerPhone('');

    const items: Array<[bigint, bigint]> = lineItems.map(item => [
      item.productId,
      BigInt(item.quantity),
    ]);

    await recordSale.mutateAsync({
      items,
      paymentMode,
      customerId,
    });

    setLineItems([]);
    setSelectedCategoryId(null);
    setSelectedProductId('');
    setQuantity('');
    setPaymentMode(PaymentMode.cash);
    setCreatedCustomerId(null);
    navigate({ to: '/' });
  };

  const totalAmount = lineItems.reduce((sum, item) => sum + Number(item.totalPrice), 0);

  // Voice autofill contexts
  const categoryOptions = categories.map(cat => ({
    label: cat.name,
    value: cat.id.toString(),
  }));

  const productOptions = products.map(prod => ({
    label: prod.name,
    value: prod.id.toString(),
  }));

  const paymentOptions = [
    { label: 'Cash', value: 'cash' },
    { label: 'UPI', value: 'upi' },
    { label: 'Credit', value: 'credit' },
  ];

  const saleAutofillContext: AutofillContext = {
    contextId: 'new-sale',
    priority: 5,
    targets: [
      createAutofillTarget(
        'category',
        (value) => { setSelectedCategoryId(BigInt(value)); markFieldEdited('category'); },
        selectedCategoryId?.toString() || '',
        userEditedFields.category,
        'select',
        categoryOptions
      ),
      createAutofillTarget(
        'product',
        (value) => { setSelectedProductId(value); markFieldEdited('product'); },
        selectedProductId,
        userEditedFields.product,
        'select',
        productOptions
      ),
      createAutofillTarget(
        'quantity',
        (value) => { setQuantity(value); markFieldEdited('quantity'); },
        quantity,
        userEditedFields.quantity,
        'number'
      ),
      createAutofillTarget(
        'paymentMode',
        (value) => { setPaymentMode(value as PaymentMode); markFieldEdited('paymentMode'); },
        paymentMode,
        userEditedFields.paymentMode,
        'select',
        paymentOptions
      ),
    ],
  };

  const customerAutofillContext: AutofillContext | null = customerDialogOpen ? {
    contextId: 'customer-dialog',
    priority: 15,
    targets: [
      createAutofillTarget(
        'customerName',
        (value) => { setCustomerName(value); markFieldEdited('customerName'); },
        customerName,
        userEditedFields.customerName,
        'text'
      ),
      createAutofillTarget(
        'customerPhone',
        (value) => { setCustomerPhone(value); markFieldEdited('customerPhone'); },
        customerPhone,
        userEditedFields.customerPhone,
        'phone'
      ),
    ],
  } : null;

  useVoiceAutofill(saleAutofillContext);
  useVoiceAutofill(customerAutofillContext);

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Sale</h1>
        <p className="text-muted-foreground">Record a new sale transaction</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={selectedCategoryId?.toString() || ''}
                  onValueChange={(value) => {
                    setSelectedCategoryId(BigInt(value));
                    setSelectedProductId('');
                    markFieldEdited('category');
                  }}
                >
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
                    <Select value={selectedProductId} onValueChange={(value) => { setSelectedProductId(value); markFieldEdited('product'); }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem
                            key={product.id.toString()}
                            value={product.id.toString()}
                            disabled={Number(product.stockQuantity) === 0}
                          >
                            {product.name} - ₹{(Number(product.sellingPrice) / 100).toFixed(2)}/unit
                            {Number(product.stockQuantity) === 0 && ' (Out of stock)'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedProductId && (
                    <div className="flex gap-2">
                      <div className="flex-1 space-y-2">
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={quantity}
                          onChange={(e) => { setQuantity(e.target.value); markFieldEdited('quantity'); }}
                          min="1"
                          max={products.find(p => p.id.toString() === selectedProductId)?.stockQuantity.toString()}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={handleAddLineItem} disabled={!quantity || parseInt(quantity) <= 0}>
                          <Plus className="mr-2 h-4 w-4" />
                          Add
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {lineItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sale Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {lineItems.map((item) => (
                    <div
                      key={item.productId.toString()}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} × ₹{(Number(item.unitPrice) / 100).toFixed(2)} = ₹
                          {(Number(item.totalPrice) / 100).toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveLineItem(item.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Payment Mode</Label>
                <Select value={paymentMode} onValueChange={(value) => { setPaymentMode(value as PaymentMode); markFieldEdited('paymentMode'); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PaymentMode.cash}>Cash</SelectItem>
                    <SelectItem value={PaymentMode.upi}>UPI</SelectItem>
                    <SelectItem value={PaymentMode.credit}>Credit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-medium">Total Amount:</span>
                  <span className="text-2xl font-bold">₹{(totalAmount / 100).toFixed(2)}</span>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmitSale}
                  disabled={lineItems.length === 0 || recordSale.isPending}
                >
                  {recordSale.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Complete Sale
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Customer</DialogTitle>
            <DialogDescription>
              Add customer details for credit sale
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name</Label>
              <Input
                id="customerName"
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => { setCustomerName(e.target.value); markFieldEdited('customerName'); }}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Phone Number (Optional)</Label>
              <Input
                id="customerPhone"
                placeholder="10-digit phone number"
                value={customerPhone}
                onChange={(e) => { setCustomerPhone(e.target.value); markFieldEdited('customerPhone'); }}
                maxLength={10}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCustomerDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateCustomer}
              disabled={!customerName.trim() || createCustomer.isPending}
            >
              {createCustomer.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create & Complete Sale'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
