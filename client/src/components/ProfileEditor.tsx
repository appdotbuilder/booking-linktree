import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { trpc } from '@/utils/trpc';
import type { UpdateUserInput, User } from '../../../server/src/schema';

interface ProfileEditorProps {
  user: User;
  onProfileUpdated: (user: User) => void;
  onCancel: () => void;
}

export function ProfileEditor({ user, onProfileUpdated, onCancel }: ProfileEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<UpdateUserInput>({
    id: user.id,
    username: user.username,
    email: user.email,
    profile_picture: user.profile_picture,
    bio: user.bio,
    instagram_url: user.instagram_url,
    twitter_url: user.twitter_url,
    linkedin_url: user.linkedin_url
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const updatedUser = await trpc.updateUser.mutate(formData);
      onProfileUpdated(updatedUser);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError('Failed to update profile. Note: Backend is using placeholder data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof UpdateUserInput, value: string) => {
    setFormData((prev: UpdateUserInput) => ({
      ...prev,
      [field]: value || null
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6 text-center">
            <Button 
              onClick={onCancel}
              variant="outline"
              className="mb-4"
            >
              ← Cancel
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">✏️ Edit Your Profile</h1>
            <p className="text-gray-600 mt-2">Update your information and customize your page</p>
          </div>

          {error && (
            <Card className="p-4 mb-6 bg-red-50 border-red-200">
              <p className="text-red-600">⚠️ {error}</p>
            </Card>
          )}

          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Picture Preview */}
              <div className="text-center">
                <Avatar className="w-20 h-20 mx-auto mb-4">
                  <AvatarImage src={formData.profile_picture || undefined} alt="Profile preview" />
                  <AvatarFallback className="text-lg">
                    {formData.username?.charAt(0).toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <p className="text-sm text-gray-500">Preview of your profile picture</p>
              </div>

              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <div className="flex items-center mt-1">
                      <span className="px-3 py-2 bg-gray-100 border border-r-0 rounded-l-md text-gray-500">
                        bookingtree.com/
                      </span>
                      <Input
                        id="username"
                        placeholder="yourname"
                        value={formData.username || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleInputChange('username', e.target.value)
                        }
                        className="rounded-l-none"
                        pattern="[a-zA-Z0-9_]+"
                        title="Username can only contain letters, numbers, and underscores"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                        handleInputChange('email', e.target.value)
                      }
                    />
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

              <div className="flex gap-3 pt-4 border-t">
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  {isLoading ? '⏳ Saving...' : '💾 Save Changes'}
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
          </Card>
        </div>
      </div>
    </div>
  );
}