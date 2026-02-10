import { useState } from 'react';
import { useGetCategories, useGetProductsByCategory, useCreateProduct, useUpdateProduct, useDeleteProduct } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Edit, Trash2, Loader2, Package } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Badge } from '../components/ui/badge';
import { useNavigate } from '@tanstack/react-router';
import { useVoiceAutofill, createAutofillTarget } from '../voice/useVoiceAutofill';
import type { AutofillContext } from '../voice/voiceTypes';

export default function ProductsPage() {
  const navigate = useNavigate();
  const { data: categories = [], isLoading: categoriesLoading } = useGetCategories();
  const [selectedCategoryId, setSelectedCategoryId] = useState<bigint | null>(null);
  const { data: products = [], isLoading: productsLoading } = useGetProductsByCategory(selectedCategoryId);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [initialQuantity, setInitialQuantity] = useState('');
  const [supplier, setSupplier] = useState('');
  
  const [userEditedFields, setUserEditedFields] = useState({
    name: false,
    category: false,
    costPrice: false,
    sellingPrice: false,
    initialQuantity: false,
    supplier: false,
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<bigint | null>(null);

  const handleOpenDialog = (product?: any) => {
    if (product) {
      setEditingProduct(product);
      setProductName(product.name);
      setProductCategory(product.categoryId.toString());
      setCostPrice((Number(product.costPrice) / 100).toString());
      setSellingPrice((Number(product.sellingPrice) / 100).toString());
      setInitialQuantity('');
      setSupplier(product.supplier || '');
    } else {
      setEditingProduct(null);
      setProductName('');
      setProductCategory(selectedCategoryId?.toString() || '');
      setCostPrice('');
      setSellingPrice('');
      setInitialQuantity('');
      setSupplier('');
    }
    setUserEditedFields({
      name: false,
      category: false,
      costPrice: false,
      sellingPrice: false,
      initialQuantity: false,
      supplier: false,
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProduct(null);
    setProductName('');
    setProductCategory('');
    setCostPrice('');
    setSellingPrice('');
    setInitialQuantity('');
    setSupplier('');
    setUserEditedFields({
      name: false,
      category: false,
      costPrice: false,
      sellingPrice: false,
      initialQuantity: false,
      supplier: false,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !productCategory || !costPrice || !sellingPrice) return;
    if (!editingProduct && !initialQuantity) return;

    const costPricePaise = BigInt(Math.round(parseFloat(costPrice) * 100));
    const sellingPricePaise = BigInt(Math.round(parseFloat(sellingPrice) * 100));

    if (editingProduct) {
      await updateProduct.mutateAsync({
        id: editingProduct.id,
        name: productName.trim(),
        categoryId: BigInt(productCategory),
        costPrice: costPricePaise,
        sellingPrice: sellingPricePaise,
        supplier: supplier.trim() || null,
      });
    } else {
      await createProduct.mutateAsync({
        name: productName.trim(),
        categoryId: BigInt(productCategory),
        costPrice: costPricePaise,
        sellingPrice: sellingPricePaise,
        initialQuantity: BigInt(initialQuantity),
        supplier: supplier.trim() || null,
      });
    }
    handleCloseDialog();
  };

  const handleDeleteClick = (id: bigint) => {
    setProductToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (productToDelete !== null) {
      await deleteProduct.mutateAsync(productToDelete);
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const markFieldEdited = (field: keyof typeof userEditedFields) => {
    setUserEditedFields(prev => ({ ...prev, [field]: true }));
  };

  // Voice autofill context
  const categoryOptions = categories.map(cat => ({
    label: cat.name,
    value: cat.id.toString(),
  }));

  const autofillContext: AutofillContext | null = dialogOpen ? {
    contextId: 'product-dialog',
    priority: 10,
    targets: [
      createAutofillTarget(
        'productName',
        (value) => { setProductName(value); markFieldEdited('name'); },
        productName,
        userEditedFields.name,
        'text'
      ),
      createAutofillTarget(
        'category',
        (value) => { setProductCategory(value); markFieldEdited('category'); },
        productCategory,
        userEditedFields.category,
        'select',
        categoryOptions
      ),
      createAutofillTarget(
        'costPrice',
        (value) => { setCostPrice(value); markFieldEdited('costPrice'); },
        costPrice,
        userEditedFields.costPrice,
        'number'
      ),
      createAutofillTarget(
        'sellingPrice',
        (value) => { setSellingPrice(value); markFieldEdited('sellingPrice'); },
        sellingPrice,
        userEditedFields.sellingPrice,
        'number'
      ),
      ...(editingProduct ? [] : [
        createAutofillTarget(
          'initialQuantity',
          (value) => { setInitialQuantity(value); markFieldEdited('initialQuantity'); },
          initialQuantity,
          userEditedFields.initialQuantity,
          'number'
        ),
      ]),
      createAutofillTarget(
        'supplier',
        (value) => { setSupplier(value); markFieldEdited('supplier'); },
        supplier,
        userEditedFields.supplier,
        'text'
      ),
    ],
  } : null;

  useVoiceAutofill(autofillContext);

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your product inventory</p>
        </div>
        <Button onClick={() => handleOpenDialog()} disabled={categories.length === 0}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {categories.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No categories available. Create a category first to add products.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category.id.toString()}
                variant={selectedCategoryId === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategoryId(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>

          {selectedCategoryId === null ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Select a category to view products</p>
              </CardContent>
            </Card>
          ) : productsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : products.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No products in this category yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Card
                  key={product.id.toString()}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => navigate({ to: '/products/$productId', params: { productId: product.id.toString() } })}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="truncate">{product.name}</span>
                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDialog(product);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(product.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Cost/unit:</span>
                        <span className="font-medium">₹{(Number(product.costPrice) / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Selling/unit:</span>
                        <span className="font-medium">₹{(Number(product.sellingPrice) / 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Stock:</span>
                        <Badge variant={Number(product.stockQuantity) > 10 ? 'default' : 'destructive'}>
                          {product.stockQuantity.toString()} units
                        </Badge>
                      </div>
                      {product.supplier && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Supplier:</span>
                          <span className="font-medium truncate ml-2">{product.supplier}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription>
              {editingProduct ? 'Update product details' : 'Create a new product in your inventory'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="productName">Product Name</Label>
                <Input
                  id="productName"
                  placeholder="e.g., Coca Cola 500ml"
                  value={productName}
                  onChange={(e) => { setProductName(e.target.value); markFieldEdited('name'); }}
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={productCategory} onValueChange={(value) => { setProductCategory(value); markFieldEdited('category'); }}>
                  <SelectTrigger id="category">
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="costPrice">Cost Price/unit (₹)</Label>
                  <Input
                    id="costPrice"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={costPrice}
                    onChange={(e) => { setCostPrice(e.target.value); markFieldEdited('costPrice'); }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sellingPrice">Selling Price/unit (₹)</Label>
                  <Input
                    id="sellingPrice"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={sellingPrice}
                    onChange={(e) => { setSellingPrice(e.target.value); markFieldEdited('sellingPrice'); }}
                  />
                </div>
              </div>

              {!editingProduct && (
                <div className="space-y-2">
                  <Label htmlFor="initialQuantity">Initial Stock (units)</Label>
                  <Input
                    id="initialQuantity"
                    type="number"
                    placeholder="0"
                    value={initialQuantity}
                    onChange={(e) => { setInitialQuantity(e.target.value); markFieldEdited('initialQuantity'); }}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="supplier">Supplier (Optional)</Label>
                <Input
                  id="supplier"
                  placeholder="e.g., ABC Distributors"
                  value={supplier}
                  onChange={(e) => { setSupplier(e.target.value); markFieldEdited('supplier'); }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  !productName.trim() ||
                  !productCategory ||
                  !costPrice ||
                  !sellingPrice ||
                  (!editingProduct && !initialQuantity) ||
                  createProduct.isPending ||
                  updateProduct.isPending
                }
              >
                {(createProduct.isPending || updateProduct.isPending) ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  editingProduct ? 'Update' : 'Create'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProduct.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
