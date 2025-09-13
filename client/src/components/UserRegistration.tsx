import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { trpc } from '@/utils/trpc';
import type { CreateUserInput, User } from '../../../server/src/schema';

interface UserRegistrationProps {
  onUserCreated: (user: User) => void;
  onBack: () => void;
}

export function UserRegistration({ onUserCreated, onBack }: UserRegistrationProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateUserInput>({
    username: '',
    email: '',
    password: '',
    profile_picture: null,
    bio: null,
    instagram_url: null,
    twitter_url: null,
    linkedin_url: null
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const user = await trpc.createUser.mutate(formData);
      onUserCreated(user);
    } catch (err) {
      console.error('Failed to create user:', err);
      setError('Failed to create user. Note: Backend is using placeholder data, so registration may not work properly.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateUserInput, value: string) => {
    setFormData((prev: CreateUserInput) => ({
      ...prev,
      [field]: value || null
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 text-center">
          <Button 
            onClick={onBack}
            variant="outline"
            className="mb-4"
          >
            ← Back to Home
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">✨ Create Your BookingTree Page</h1>
          <p className="text-gray-600 mt-2">Set up your personalized booking page</p>
        </div>

        {error && (
          <Card className="p-4 mb-6 bg-red-50 border-red-200">
            <p className="text-red-600">⚠️ {error}</p>
          </Card>
        )}

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="username">Username *</Label>
                  <div className="flex items-center mt-1">
                    <span className="px-3 py-2 bg-gray-100 border border-r-0 rounded-l-md text-gray-500">
                      bookingtree.com/
                    </span>
                    <Input
                      id="username"
                      placeholder="yourname"
                      value={formData.username}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        handleInputChange('username', e.target.value)
                      }
                      className="rounded-l-none"
                      required
                      pattern="[a-zA-Z0-9_]+"
                      title="Username can only contain letters, numbers, and underscores"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Your unique URL. Use only letters, numbers, and underscores.
                  </p>
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('email', e.target.value)
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('password', e.target.value)
                    }
                    required
                    minLength={8}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum 8 characters
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Customization */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Profile Customization</h3>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="profile_picture">Profile Picture URL</Label>
                  <Input
                    id="profile_picture"
                    type="url"
                    placeholder="https://example.com/your-photo.jpg"
                    value={formData.profile_picture || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('profile_picture', e.target.value)
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="bio">Bio / About Me</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell visitors about yourself and what you offer..."
                    value={formData.bio || ''}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
                      handleInputChange('bio', e.target.value)
                    }
                    rows={4}
                  />
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Social Media Links</h3>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="instagram_url">📷 Instagram</Label>
                  <Input
                    id="instagram_url"
                    type="url"
                    placeholder="https://instagram.com/yourusername"
                    value={formData.instagram_url || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('instagram_url', e.target.value)
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="twitter_url">🐦 Twitter</Label>
                  <Input
                    id="twitter_url"
                    type="url"
                    placeholder="https://twitter.com/yourusername"
                    value={formData.twitter_url || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('twitter_url', e.target.value)
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="linkedin_url">💼 LinkedIn</Label>
                  <Input
                    id="linkedin_url"
                    type="url"
                    placeholder="https://linkedin.com/in/yourusername"
                    value={formData.linkedin_url || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleInputChange('linkedin_url', e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-purple-600 hover:bg-purple-700"
              size="lg"
            >
              {isLoading ? '⏳ Creating...' : '🚀 Create My Page'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}