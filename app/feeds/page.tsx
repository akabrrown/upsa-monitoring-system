import { getLatestPosts } from '@/lib/db/posts';
import { ClientFeeds } from '@/components/client-feeds';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function FeedsPage() {
  const latestPosts = await getLatestPosts(100); // Fetch up to 100 recent posts

  return (
    <main className="flex-1 bg-gray-50 pb-12">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Dashboard
          </Link>
          
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">Latest Campus Feeds</h1>
          <p className="text-gray-500 max-w-2xl">
            Browse and filter the latest social media updates from all UPSA student organizations.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ClientFeeds initialPosts={latestPosts} />
      </div>
    </main>
  );
}
