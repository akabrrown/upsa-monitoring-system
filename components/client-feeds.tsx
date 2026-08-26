'use client';

import { useState } from 'react';
import { PostCard } from './post-card';
import type { Post } from '@/types';
import Link from 'next/link';

type EnrichedPost = Post & { platform: string; org_name: string; org_slug: string; handle: string | null };

export function ClientFeeds({ initialPosts }: { initialPosts: EnrichedPost[] }) {
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('all');

  const filteredPosts = initialPosts.filter(post => {
    const matchesSearch = search === '' || 
      post.content?.toLowerCase().includes(search.toLowerCase()) || 
      post.org_name.toLowerCase().includes(search.toLowerCase());
      
    const matchesPlatform = platform === 'all' || post.platform === platform;
    
    return matchesSearch && matchesPlatform;
  });

  // Get unique platforms for the filter dropdown
  const platforms = ['all', ...Array.from(new Set(initialPosts.map(p => p.platform))).filter(Boolean)];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input 
          type="text" 
          placeholder="Search posts or organizations..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
        />
        <select 
          value={platform} 
          onChange={e => setPlatform(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white focus:ring-blue-500 focus:border-blue-500 capitalize"
        >
          {platforms.map(p => (
            <option key={p} value={p}>{p === 'all' ? 'All Platforms' : p}</option>
          ))}
        </select>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <h3 className="text-lg font-medium text-gray-900 mb-1">No posts found</h3>
          <p className="text-gray-500">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPosts.map(post => (
            <div key={post.id} className="flex flex-col">
              <Link 
                href={`/dashboard/${post.org_slug}`} 
                className="text-sm font-semibold text-blue-600 hover:underline mb-2 block"
              >
                {post.org_name}
              </Link>
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
