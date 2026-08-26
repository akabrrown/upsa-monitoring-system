'use client';

import { useState } from 'react';
import { PostCard } from './post-card';
import { Button } from './ui';
import { Loader2 } from 'lucide-react';
import type { Post } from '@/types';

interface PostFeedProps {
  initialPosts: Array<Post & { platform: string; org_name?: string; handle?: string | null }>;
  initialTotal: number;
  initialHasMore: boolean;
  orgSlug: string;
  platform?: string;
}

export function PostFeed({ 
  initialPosts, 
  initialTotal, 
  initialHasMore, 
  orgSlug,
  platform 
}: PostFeedProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [offset, setOffset] = useState(initialPosts.length);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = async () => {
    setIsLoading(true);
    try {
      const url = new URL(`/api/organizations/${orgSlug}/posts`, window.location.origin);
      url.searchParams.set('offset', offset.toString());
      if (platform) {
        url.searchParams.set('platform', platform);
      }

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Failed to fetch posts');
      
      const data = await res.json();
      
      setPosts(prev => [...prev, ...data.posts]);
      setHasMore(data.has_more);
      setOffset(prev => prev + data.posts.length);
    } catch (error) {
      console.error('Error loading more posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
        <h3 className="text-lg font-medium text-gray-900 mb-1">No posts found</h3>
        <p className="text-gray-500">
          {platform ? `No posts available for ${platform} yet.` : "We haven't tracked any posts for this organization yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {posts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
      
      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button 
            variant="outline" 
            size="lg" 
            onClick={loadMore} 
            disabled={isLoading}
            className="w-full sm:w-auto min-w-[200px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More Posts'
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
