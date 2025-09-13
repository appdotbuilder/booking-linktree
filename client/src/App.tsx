import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { UserProfile } from './components/UserProfile';
import { UserRegistration } from './components/UserRegistration';
import { trpc } from '@/utils/trpc';
import type { User } from '../../server/src/schema';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'register' | 'profile'>('home');
  const [searchUsername, setSearchUsername] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Extract username from URL path
  const extractUsernameFromPath = () => {
    const path = window.location.pathname;
    if (path.startsWith('/') && path.length > 1) {
      return path.substring(1); // Remove leading slash
    }
    return null;
  };

  // Load user profile based on URL
  useEffect(() => {
    const username = extractUsernameFromPath();
    if (username) {
      loadUserProfile(username);
    }
  }, []);

  const loadUserProfile = async (username: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const user = await trpc.getUserByUsername.query({ username });
      if (user) {
        setCurrentUser(user);
        setCurrentView('profile');
      } else {
        setError(`User "@${username}" not found`);
        setCurrentView('home');
      }
    } catch (err) {
      console.error('Failed to load user:', err);
      setError('Failed to load user profile. Note: Backend is using placeholder data.');
      setCurrentView('home');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchUsername.trim()) {
      window.history.pushState(null, '', `/${searchUsername}`);
      loadUserProfile(searchUsername.trim());
    }
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setCurrentUser(null);
    setError(null);
    window.history.pushState(null, '', '/');
  };

  const handleUserCreated = (user: User) => {
    setCurrentUser(user);
    setCurrentView('profile');
    window.history.pushState(null, '', `/${user.username}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100">
      {currentView === 'home' && (
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🔗 BookingTree
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Create your personalized booking page and showcase your services & products
            </p>
            
            {error && (
              <Card className="p-4 mb-6 bg-red-50 border-red-200">
                <p className="text-red-600">⚠️ {error}</p>
              </Card>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
              <p className="text-yellow-800 text-sm">
                📝 <strong>Development Note:</strong> The backend is using placeholder implementations. 
                User data and services/products will not persist between sessions.
              </p>
            </div>
            
            <Card className="p-6 mb-6">
              <h2 className="text-2xl font-semibold mb-4">Find a User</h2>
              <form onSubmit={handleSearchSubmit} className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">@</span>
                    <Input
                      placeholder="Enter username"
                      value={searchUsername}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchUsername(e.target.value)}
                      className="pl-8"
                      required
                    />
                  </div>
                  <Button type="submit">
                    🔍 Find Profile
                  </Button>
                </div>
              </form>
            </Card>

            <div className="flex gap-4 justify-center">
              <Button 
                onClick={() => setCurrentView('register')}
                size="lg"
                className="bg-purple-600 hover:bg-purple-700"
              >
                ✨ Create Your Page
              </Button>
            </div>

            <div className="mt-12 text-center">
              <h3 className="text-lg font-semibold mb-4">How it works</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-4">
                  <div className="text-2xl mb-2">👤</div>
                  <h4 className="font-semibold mb-2">Create Profile</h4>
                  <p className="text-sm text-gray-600">Sign up and customize your personal page</p>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl mb-2">🛍️</div>
                  <h4 className="font-semibold mb-2">Add Services & Products</h4>
                  <p className="text-sm text-gray-600">List your services and products for booking</p>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl mb-2">📱</div>
                  <h4 className="font-semibold mb-2">Share Your Link</h4>
                  <p className="text-sm text-gray-600">Share your unique URL: example.com/yourname</p>
                </Card>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentView === 'register' && (
        <UserRegistration 
          onUserCreated={handleUserCreated}
          onBack={handleBackToHome}
        />
      )}

      {currentView === 'profile' && currentUser && (
        <UserProfile 
          user={currentUser}
          onBack={handleBackToHome}
        />
      )}
    </div>
  );
}

export default App;