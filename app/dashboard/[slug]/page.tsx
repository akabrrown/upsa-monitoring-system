import { notFound } from 'next/navigation';
import { SubscribeButton } from '@/components/subscribe-button';
import { PlatformBadge } from '@/components/platform-badge';
import { PostFeed } from '@/components/post-feed';
import { getOrgBySlug } from '@/lib/db/organizations';
import { getPostsByOrg } from '@/lib/db/posts';
import { CATEGORY_CONFIG } from '@/lib/constants';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function OrgDetailPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> | { slug: string }
}) {
  const resolvedParams = await params;
  const org = await getOrgBySlug(resolvedParams.slug);
  if (!org) notFound();

  const { posts, total, has_more } = await getPostsByOrg(org.id);

  const categoryConfig = org.category ? CATEGORY_CONFIG[org.category] : null;

  // Add org name and handle to posts for the PostCard
  const enrichedPosts = posts.map(p => {
    const handle = org.social_handles.find(h => h.id === p.handle_id);
    return {
      ...p,
      platform: handle?.platform ?? '',
      handle: handle?.handle,
      org_name: org.name
    };
  });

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

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              {org.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={org.logo_url} 
                  alt={org.name} 
                  className="w-20 h-20 rounded-full object-cover border-2 border-gray-100 bg-white shadow-sm"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-900 font-bold text-2xl border-2 border-primary-200 shadow-sm">
                  {org.name.charAt(0)}
                </div>
              )}
              
              <div className="pt-1">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{org.name}</h1>
                
                {org.category && categoryConfig && (
                  <span 
                    className="inline-block mt-2 px-2.5 py-1 rounded-md text-sm font-medium"
                    style={{ backgroundColor: categoryConfig.bgColor, color: categoryConfig.color }}
                  >
                    {org.category}
                  </span>
                )}
                
                <div className="flex flex-wrap gap-2 mt-4">
                  {org.social_handles.map(handle => (
                    <PlatformBadge key={handle.id} platform={handle.platform} />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 pt-1">
              <SubscribeButton 
                orgId={org.id} 
                initialIsSubscribed={false}
                className="w-full md:w-auto h-11 px-6 text-base"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Updates</h2>
          <span className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
            {org.total_posts} total posts
          </span>
        </div>

        <PostFeed 
          initialPosts={enrichedPosts}
          initialTotal={total}
          initialHasMore={has_more}
          orgSlug={org.slug}
        />
      </div>
    </main>
  );
}
