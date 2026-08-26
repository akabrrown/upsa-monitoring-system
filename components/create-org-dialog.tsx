'use client';

import { useState } from 'react';
import { Button, Input } from './ui';
import { createOrganization } from '@/lib/actions';
import { Plus, X, Loader2 } from 'lucide-react';
import { CATEGORY_CONFIG } from '@/lib/constants';

export function CreateOrgDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await createOrganization(formData);

    if (res.success) {
      setIsOpen(false);
    } else {
      setError(res.error || 'Failed to create organization');
    }
    setIsLoading(false);
  };

  const autoGenerateSlug = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slugInput = document.getElementById('slug') as HTMLInputElement;
    if (slugInput && !slugInput.value) {
      slugInput.value = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className="gap-2">
        <Plus className="w-4 h-4" />
        New Organization
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
              <h2 className="text-xl font-bold text-gray-900">Create Organization</h2>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              <form id="create-org-form" onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-100">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Organization Details</h3>
                  
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-gray-700">Name *</label>
                    <Input id="name" name="name" required placeholder="e.g. UPSA Law School" onChange={autoGenerateSlug} />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="slug" className="text-sm font-medium text-gray-700">Slug *</label>
                    <Input id="slug" name="slug" required placeholder="e.g. upsa-law-school" />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="category" className="text-sm font-medium text-gray-700">Category</label>
                    <select 
                      id="category" 
                      name="category"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Select a category (optional)</option>
                      {Object.keys(CATEGORY_CONFIG).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="logo_url" className="text-sm font-medium text-gray-700">Logo URL</label>
                    <Input id="logo_url" name="logo_url" placeholder="https://example.com/logo.png" />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Social Handles (Optional)</h3>
                  
                  <div className="space-y-2">
                    <label htmlFor="instagram_url" className="text-sm font-medium text-gray-700">Instagram URL</label>
                    <Input id="instagram_url" name="instagram_url" placeholder="https://instagram.com/..." />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="twitter_url" className="text-sm font-medium text-gray-700">X (Twitter) URL</label>
                    <Input id="twitter_url" name="twitter_url" placeholder="https://x.com/..." />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="facebook_url" className="text-sm font-medium text-gray-700">Facebook URL</label>
                    <Input id="facebook_url" name="facebook_url" placeholder="https://facebook.com/..." />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="tiktok_url" className="text-sm font-medium text-gray-700">TikTok URL</label>
                    <Input id="tiktok_url" name="tiktok_url" placeholder="https://tiktok.com/@..." />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="website_url" className="text-sm font-medium text-gray-700">Website URL (RSS)</label>
                    <Input id="website_url" name="website_url" placeholder="https://example.com/feed" />
                  </div>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 shrink-0">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button form="create-org-form" type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
