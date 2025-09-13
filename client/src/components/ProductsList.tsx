import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ProductForm } from './ProductForm';
import { trpc } from '@/utils/trpc';
import type { Product } from '../../../server/src/schema';

interface ProductsListProps {
  products: Product[];
  isOwner: boolean;
  onProductUpdated: (product: Product) => void;
  onProductDeleted: (productId: number) => void;
}

export function ProductsList({ products, isOwner, onProductUpdated, onProductDeleted }: ProductsListProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setIsEditDialogOpen(true);
  };

  const handleProductUpdated = (updatedProduct: Product) => {
    onProductUpdated(updatedProduct);
    setIsEditDialogOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteClick = async (productId: number) => {
    setDeletingProductId(productId);
    try {
      await trpc.deleteProduct.mutate({ id: productId });
      onProductDeleted(productId);
    } catch (error) {
      console.error('Failed to delete product:', error);
    } finally {
      setDeletingProductId(null);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product: Product) => (
        <Card key={product.id} className="overflow-hidden">
          {/* Product Image */}
          <div className="aspect-video bg-gray-100 relative">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `
                      <div class="w-full h-full flex items-center justify-center text-gray-400">
                        <div class="text-center">
                          <div class="text-4xl mb-2">📦</div>
                          <div class="text-sm">Image not available</div>
                        </div>
                      </div>
                    `;
                  }
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <div className="text-4xl mb-2">📦</div>
                  <div className="text-sm">No image</div>
                </div>
              </div>
            )}
          </div>

          {/* Product Content */}
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-2 line-clamp-2">{product.name}</h3>
            
            {product.description && (
              <p className="text-gray-600 text-sm mb-3 line-clamp-3">{product.description}</p>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl font-bold text-green-600">
                {formatPrice(product.price)}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              {!isOwner && (
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  🛒 Buy Now
                </Button>
              )}

              {isOwner && (
                <div className="flex gap-2">
                  <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => handleEditClick(product)}
                      >
                        ✏️ Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Product</DialogTitle>
                      </DialogHeader>
                      {editingProduct && (
                        <ProductForm
                          userId={product.user_id}
                          product={editingProduct}
                          onProductCreated={handleProductUpdated}
                          onCancel={() => setIsEditDialogOpen(false)}
                        />
                      )}
                    </DialogContent>
                  </Dialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 text-red-600 hover:text-red-700"
                        disabled={deletingProductId === product.id}
                      >
                        {deletingProductId === product.id ? '⏳' : '🗑️'} Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{product.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteClick(product.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>

            <div className="text-xs text-gray-400 mt-4 pt-3 border-t">
              Created: {product.created_at.toLocaleDateString()}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}