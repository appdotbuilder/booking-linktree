import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { trpc } from '@/utils/trpc';
import type { CreateServiceInput, UpdateServiceInput, Service } from '../../../server/src/schema';

interface ServiceFormProps {
  userId: number;
  service?: Service;
  onServiceCreated: (service: Service) => void;
  onCancel: () => void;
}

export function ServiceForm({ userId, service, onServiceCreated, onCancel }: ServiceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isEditing = Boolean(service);
  
  const [formData, setFormData] = useState<CreateServiceInput | UpdateServiceInput>(
    isEditing && service ? {
      id: service.id,
      name: service.name,
      description: service.description,
      price: service.price,
      duration_minutes: service.duration_minutes,
      is_available: service.is_available
    } : {
      user_id: userId,
      name: '',
      description: null,
      price: 0,
      duration_minutes: 30,
      is_available: true
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let result: Service;
      if (isEditing && service) {
        result = await trpc.updateService.mutate(formData as UpdateServiceInput);
      } else {
        result = await trpc.createService.mutate(formData as CreateServiceInput);
      }
      onServiceCreated(result);
    } catch (err) {
      console.error('Failed to save service:', err);
      setError('Failed to save service. Note: Backend is using placeholder data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateServiceInput, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: field === 'description' && value === '' ? null : value
    }));
  };

  const durationOptions = [
    { value: 15, label: '15 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '1 hour' },
    { value: 90, label: '1.5 hours' },
    { value: 120, label: '2 hours' },
    { value: 180, label: '3 hours' },
    { value: 240, label: '4 hours' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
          ⚠️ {error}
        </div>
      )}

      <div className="grid gap-4">
        <div>
          <Label htmlFor="name">Service Name *</Label>
          <Input
            id="name"
            placeholder="e.g., 30-Minute Consultation, Haircut & Style"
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
            placeholder="Describe what this service includes..."
            value={('description' in formData) ? (formData.description || '') : ''}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
              handleInputChange('description', e.target.value)
            }
            rows={3}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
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
            <Label htmlFor="duration">Duration *</Label>
            <Select
              value={('duration_minutes' in formData && formData.duration_minutes) ? formData.duration_minutes.toString() : '30'}
              onValueChange={(value: string) => handleInputChange('duration_minutes', parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {durationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Switch
            id="is_available"
            checked={('is_available' in formData) ? formData.is_available : true}
            onCheckedChange={(checked: boolean) => handleInputChange('is_available', checked)}
          />
          <Label htmlFor="is_available" className="cursor-pointer">
            Service is available for booking
          </Label>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? '⏳ Saving...' : isEditing ? '💾 Update Service' : '➕ Create Service'}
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