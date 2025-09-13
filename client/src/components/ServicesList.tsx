import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ServiceForm } from './ServiceForm';
import { trpc } from '@/utils/trpc';
import type { Service } from '../../../server/src/schema';

interface ServicesListProps {
  services: Service[];
  isOwner: boolean;
  onServiceUpdated: (service: Service) => void;
  onServiceDeleted: (serviceId: number) => void;
}

export function ServicesList({ services, isOwner, onServiceUpdated, onServiceDeleted }: ServicesListProps) {
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deletingServiceId, setDeletingServiceId] = useState<number | null>(null);

  const handleEditClick = (service: Service) => {
    setEditingService(service);
    setIsEditDialogOpen(true);
  };

  const handleServiceUpdated = (updatedService: Service) => {
    onServiceUpdated(updatedService);
    setIsEditDialogOpen(false);
    setEditingService(null);
  };

  const handleDeleteClick = async (serviceId: number) => {
    setDeletingServiceId(serviceId);
    try {
      await trpc.deleteService.mutate({ id: serviceId });
      onServiceDeleted(serviceId);
    } catch (error) {
      console.error('Failed to delete service:', error);
    } finally {
      setDeletingServiceId(null);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    } else if (minutes === 60) {
      return '1 hour';
    } else if (minutes % 60 === 0) {
      return `${minutes / 60} hours`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}min`;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="grid gap-4">
      {services.map((service: Service) => (
        <Card key={service.id} className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-xl font-semibold">{service.name}</h3>
                <Badge variant={service.is_available ? 'default' : 'secondary'}>
                  {service.is_available ? '✅ Available' : '❌ Unavailable'}
                </Badge>
              </div>

              {service.description && (
                <p className="text-gray-600 mb-4">{service.description}</p>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💰</span>
                  <div>
                    <div className="text-sm text-gray-500">Price</div>
                    <div className="font-semibold">{formatPrice(service.price)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-lg">⏰</span>
                  <div>
                    <div className="text-sm text-gray-500">Duration</div>
                    <div className="font-semibold">{formatDuration(service.duration_minutes)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="ml-4 space-y-2">
              {!isOwner && service.is_available && (
                <Button className="bg-green-600 hover:bg-green-700">
                  📅 Book Now
                </Button>
              )}

              {isOwner && (
                <div className="flex flex-col gap-2">
                  <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditClick(service)}
                      >
                        ✏️ Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Service</DialogTitle>
                      </DialogHeader>
                      {editingService && (
                        <ServiceForm
                          userId={service.user_id}
                          service={editingService}
                          onServiceCreated={handleServiceUpdated}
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
                        className="text-red-600 hover:text-red-700"
                        disabled={deletingServiceId === service.id}
                      >
                        {deletingServiceId === service.id ? '⏳' : '🗑️'} Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Service</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{service.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteClick(service.id)}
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
          </div>

          <div className="text-xs text-gray-400 mt-4 pt-4 border-t">
            Created: {service.created_at.toLocaleDateString()} • 
            Updated: {service.updated_at.toLocaleDateString()}
          </div>
        </Card>
      ))}
    </div>
  );
}