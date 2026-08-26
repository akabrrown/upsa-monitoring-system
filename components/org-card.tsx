import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from './ui';
import { SubscribeButton } from './subscribe-button';
import { PlatformBadge } from './platform-badge';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import type { OrganizationWithStats } from '@/types';

interface OrgCardProps {
  org: OrganizationWithStats;
  isSubscribed: boolean;
}

export function OrgCard({ org, isSubscribed }: OrgCardProps) {
  const categoryConfig = org.category ? CATEGORY_CONFIG[org.category] : null;

  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow border-gray-200">
      <CardHeader className="flex flex-row items-start gap-4 pb-4">
        {org.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img 
            src={org.logo_url} 
            alt={`${org.name} logo`} 
            className="w-16 h-16 rounded-full object-cover border border-gray-200 bg-white"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-900 font-bold text-xl border border-primary-200">
            {org.name.charAt(0)}
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <Link href={`/dashboard/${org.slug}`} className="block hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded">
            <h3 className="font-bold text-lg text-gray-900 truncate" title={org.name}>
              {org.name}
            </h3>
          </Link>
          
          {org.category && categoryConfig && (
            <span 
              className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium"
              style={{ backgroundColor: categoryConfig.bgColor, color: categoryConfig.color }}
            >
              {org.category}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-4">
        <div className="flex flex-wrap gap-1.5 mb-4">
          {org.social_handles.map(handle => (
            <PlatformBadge key={handle.id} platform={handle.platform} />
          ))}
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
          <div>
            <p className="text-gray-500 font-medium">Total Posts</p>
            <p className="font-semibold text-gray-900">{org.total_posts}</p>
          </div>
          <div>
            <p className="text-gray-500 font-medium">Latest Update</p>
            <p className="font-semibold text-gray-900">{timeAgo(org.latest_post_at)}</p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0 border-t border-gray-100 mt-4 flex items-center justify-between">
        <Link 
          href={`/dashboard/${org.slug}`}
          className="text-sm font-medium text-primary-900 hover:text-primary-700 p-4 -ml-4"
        >
          View Feed →
        </Link>
        <SubscribeButton 
          orgId={org.id} 
          initialIsSubscribed={isSubscribed}
          className="mt-4 -mb-4 -mr-4 mb-0"
        />
      </CardFooter>
    </Card>
  );
}
