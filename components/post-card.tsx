import { Card, CardContent, CardFooter, CardHeader } from './ui';
import { PlatformBadge } from './platform-badge';
import { ExternalLink, Image as ImageIcon, Video } from 'lucide-react';
import { timeAgo, formatDate } from '@/lib/utils';
import type { Post } from '@/types';

interface PostCardProps {
  post: Post & { platform: string; org_name?: string; handle?: string | null };
}

export function PostCard({ post }: PostCardProps) {
  const hasMedia = post.media_urls && post.media_urls.length > 0;
  const isVideo = post.post_type === 'video' || post.post_type === 'tiktok';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all hover:shadow-md border-gray-200">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3 bg-gray-50 border-b border-gray-100">
        <div className="flex flex-col space-y-1">
          {post.org_name && (
            <span className="font-semibold text-sm text-gray-900">{post.org_name}</span>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span title={formatDate(post.published_at)}>{timeAgo(post.published_at)}</span>
            {post.handle && <span>• @{post.handle}</span>}
          </div>
        </div>
        <PlatformBadge platform={post.platform} />
      </CardHeader>

      <CardContent className="flex-1 p-0 flex flex-col">
        {hasMedia && (
          <div className="relative aspect-video w-full overflow-hidden bg-gray-100 border-b border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={post.media_urls![0]} 
              alt="Post media" 
              className="object-cover w-full h-full"
              loading="lazy"
              onError={(e) => {
                // Fallback if image fails to load
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center');
                const icon = document.createElement('div');
                icon.innerHTML = 'Media unavailable';
                icon.className = 'text-sm text-gray-400';
                e.currentTarget.parentElement?.appendChild(icon);
              }}
            />
            {isVideo && (
              <div className="absolute top-2 right-2 bg-black/60 rounded p-1.5 text-white backdrop-blur-sm">
                <Video className="w-4 h-4" />
              </div>
            )}
            {!isVideo && post.media_urls!.length > 1 && (
              <div className="absolute top-2 right-2 bg-black/60 rounded p-1.5 text-white text-xs font-bold backdrop-blur-sm">
                1/{post.media_urls!.length}
              </div>
            )}
          </div>
        )}

        <div className="p-5 flex-1">
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
            {post.content ? (
              post.content.length > 250 ? `${post.content.slice(0, 250)}...` : post.content
            ) : (
              <span className="italic text-gray-400 flex items-center gap-2">
                {hasMedia ? <ImageIcon className="w-4 h-4" /> : null}
                [Media post with no caption]
              </span>
            )}
          </p>
        </div>
      </CardContent>

      <CardFooter className="pt-0 pb-4 px-5">
        <a 
          href={post.url ?? '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center text-sm font-medium text-primary-900 hover:text-primary-700 transition-colors"
        >
          View Original <ExternalLink className="w-4 h-4 ml-1.5" />
        </a>
      </CardFooter>
    </Card>
  );
}
