import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ServicesList } from './ServicesList';
import { ProductsList } from './ProductsList';
import { ServiceForm } from './ServiceForm';
import { ProductForm } from './ProductForm';
import { ProfileEditor } from './ProfileEditor';
import { trpc } from '@/utils/trpc';
import type { User, Service, Product } from '../../../server/src/schema';

interface UserProfileProps {
  user: User;
  onBack: () => void;
}

export function UserProfile({ user, onBack }: UserProfileProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'services' | 'products'>('services');
  const [isOwner] = useState(true); // For MVP, assume user is always the owner
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(user);

  const loadUserData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [servicesData, productsData] = await Promise.all([
        trpc.getServicesByUserId.query({ user_id: user.id }),
        trpc.getProductsByUserId.query({ user_id: user.id })
      ]);
      setServices(servicesData);
      setProducts(productsData);
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const handleServiceCreated = (service: Service) => {
    setServices((prev: Service[]) => [...prev, service]);
    setShowServiceForm(false);
  };

  const handleProductCreated = (product: Product) => {
    setProducts((prev: Product[]) => [...prev, product]);
    setShowProductForm(false);
  };

  const handleServiceUpdated = (updatedService: Service) => {
    setServices((prev: Service[]) => 
      prev.map((service: Service) => 
        service.id === updatedService.id ? updatedService : service
      )
    );
  };

  const handleProductUpdated = (updatedProduct: Product) => {
    setProducts((prev: Product[]) => 
      prev.map((product: Product) => 
        product.id === updatedProduct.id ? updatedProduct : product
      )
    );
  };

  const handleServiceDeleted = (serviceId: number) => {
    setServices((prev: Service[]) => 
      prev.filter((service: Service) => service.id !== serviceId)
    );
  };

  const handleProductDeleted = (productId: number) => {
    setProducts((prev: Product[]) => 
      prev.filter((product: Product) => product.id !== productId)
    );
  };

  const handleProfileUpdated = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setShowProfileEditor(false);
  };

  const getSocialLinks = () => {
    const links = [];
    if (currentUser.instagram_url) {
      links.push({ name: 'Instagram', url: currentUser.instagram_url, icon: '📷' });
    }
    if (currentUser.twitter_url) {
      links.push({ name: 'Twitter', url: currentUser.twitter_url, icon: '🐦' });
    }
    if (currentUser.linkedin_url) {
      links.push({ name: 'LinkedIn', url: currentUser.linkedin_url, icon: '💼' });
    }
    return links;
  };

  if (showProfileEditor) {
    return (
      <ProfileEditor
        user={currentUser}
        onProfileUpdated={handleProfileUpdated}
        onCancel={() => setShowProfileEditor(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <Button onClick={onBack} variant="outline">
              ← Back to Home
            </Button>
            {isOwner && (
              <Button onClick={() => setShowProfileEditor(true)} variant="outline">
                ✏️ Edit Profile
              </Button>
            )}
          </div>

          {/* Profile Section */}
          <Card className="p-8 mb-8 text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4">
              <AvatarImage src={currentUser.profile_picture || undefined} alt={currentUser.username} />
              <AvatarFallback className="text-2xl">
                {currentUser.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              @{currentUser.username}
            </h1>
            
            {currentUser.bio && (
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                {currentUser.bio}
              </p>
            )}

            {/* Social Links */}
            {getSocialLinks().length > 0 && (
              <div className="flex gap-4 justify-center mb-6">
                {getSocialLinks().map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-white border rounded-full hover:bg-gray-50 transition-colors"
                  >
                    <span>{link.icon}</span>
                    <span>{link.name}</span>
                  </a>
                ))}
              </div>
            )}

            <div className="text-sm text-gray-500">
              Member since {currentUser.created_at.toLocaleDateString()}
            </div>
          </Card>

          {/* Content Tabs */}
          <div className="mb-6">
            <div className="flex space-x-1 bg-white p-1 rounded-lg shadow-sm">
              <button
                onClick={() => setActiveTab('services')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'services'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                🛠️ Services ({services.length})
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'products'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                🛍️ Products ({products.length})
              </button>
            </div>
          </div>

          {/* Services Tab */}
          {activeTab === 'services' && (
            <div>
              {isOwner && (
                <div className="mb-6">
                  {!showServiceForm ? (
                    <Button onClick={() => setShowServiceForm(true)}>
                      ➕ Add New Service
                    </Button>
                  ) : (
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4">Add New Service</h3>
                      <ServiceForm
                        userId={currentUser.id}
                        onServiceCreated={handleServiceCreated}
                        onCancel={() => setShowServiceForm(false)}
                      />
                    </Card>
                  )}
                </div>
              )}

              {isLoading ? (
                <Card className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p>Loading services...</p>
                </Card>
              ) : services.length === 0 ? (
                <Card className="p-8 text-center">
                  <div className="text-6xl mb-4">🛠️</div>
                  <h3 className="text-xl font-semibold mb-2">No Services Yet</h3>
                  <p className="text-gray-600">
                    {isOwner 
                      ? "Add your first service to start accepting bookings!" 
                      : "This user hasn't added any services yet."}
                  </p>
                </Card>
              ) : (
                <ServicesList
                  services={services}
                  isOwner={isOwner}
                  onServiceUpdated={handleServiceUpdated}
                  onServiceDeleted={handleServiceDeleted}
                />
              )}
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              {isOwner && (
                <div className="mb-6">
                  {!showProductForm ? (
                    <Button onClick={() => setShowProductForm(true)}>
                      ➕ Add New Product
                    </Button>
                  ) : (
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
                      <ProductForm
                        userId={currentUser.id}
                        onProductCreated={handleProductCreated}
                        onCancel={() => setShowProductForm(false)}
                      />
                    </Card>
                  )}
                </div>
              )}

              {isLoading ? (
                <Card className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p>Loading products...</p>
                </Card>
              ) : products.length === 0 ? (
                <Card className="p-8 text-center">
                  <div className="text-6xl mb-4">🛍️</div>
                  <h3 className="text-xl font-semibold mb-2">No Products Yet</h3>
                  <p className="text-gray-600">
                    {isOwner 
                      ? "Add your first product to start selling!" 
                      : "This user hasn't added any products yet."}
                  </p>
                </Card>
              ) : (
                <ProductsList
                  products={products}
                  isOwner={isOwner}
                  onProductUpdated={handleProductUpdated}
                  onProductDeleted={handleProductDeleted}
                />
              )}
            </div>
          )}

          {/* Backend Warning */}
          <Card className="p-4 mt-8 bg-yellow-50 border-yellow-200">
            <p className="text-yellow-800 text-sm text-center">
              📝 <strong>Development Note:</strong> Backend is using placeholder implementations. 
              Changes may not persist between sessions.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}