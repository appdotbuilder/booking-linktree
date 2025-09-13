import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { trpc } from '@/utils/trpc';
import type { CreateProductInput, UpdateProductInput, Product } from '../../../server/src/schema';

interface ProductFormProps {
  userId: number;
  product?: Product;
  onProductCreated: (product: Product) => void;
  onCancel: () => void;
}

export function ProductForm({ userId, product, onProductCreated, onCancel }: ProductFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isEditing = Boolean(product);
  
  const [formData, setFormData] = useState<CreateProductInput | UpdateProductInput>(
    isEditing && product ? {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      image_url: product.image_url
    } : {
      user_id: userId,
      name: '',
      description: null,
      price: 0,
      image_url: null
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let result: Product;
      if (isEditing && product) {
        result = await trpc.updateProduct.mutate(formData as UpdateProductInput);
      } else {
        result = await trpc.createProduct.mutate(formData as CreateProductInput);
      }
      onProductCreated(result);
    } catch (err) {
      console.error('Failed to save product:', err);
      setError('Failed to save product. Note: Backend is using placeholder data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateProductInput, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (field === 'description' || field === 'image_url') && value === '' ? null : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
          ⚠️ {error}
        </div>
      )}

      <div className="grid gap-4">
        <div>
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            placeholder="e.g., Custom T-Shirt, Digital Art Print"
            value={('name' in formData) ? formData.name : ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              handleInputChange('name', e.target.value)
            }
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe your product, materials, sizes, etc..."
            value={('description' in formData) ? (formData.description || '') : ''}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
              handleInputChange('description', e.target.value)
            }
            rows={4}
          />
        </div>

        <div>
          <Label htmlFor="price">Price (USD) *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
            <Input
              id="price"
              type="number"
              placeholder="0.00"
              value={('price' in formData) ? formData.price : 0}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                handleInputChange('price', parseFloat(e.target.value) || 0)
              }
              className="pl-8"
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="image_url">Product Image URL</Label>
          <Input
            id="image_url"
            type="url"
            placeholder="https://example.com/product-image.jpg"
            value={('image_url' in formData) ? (formData.image_url || '') : ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
              handleInputChange('image_url', e.target.value)
            }
          />
          <p className="text-xs text-gray-500 mt-1">
            Add a URL to showcase your product image
          </p>
        </div>

        {/* Image Preview */}
        {('image_url' in formData) && formData.image_url && (
          <div>
            <Label>Image Preview</Label>
            <div className="mt-2 border rounded-lg overflow-hidden bg-gray-50">
              <img
                src={formData.image_url}
                alt="Product preview"
                className="w-full h-48 object-cover"
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `
                      <div class="w-full h-48 flex items-center justify-center text-gray-400">
                        <div class="text-center">
                          <div class="text-2xl mb-2">❌</div>
                          <div class="text-sm">Invalid image URL</div>
                        </div>
                      </div>
                    `;
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? '⏳ Saving...' : isEditing ? '💾 Update Product' : '➕ Create Product'}
        </Button>
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}