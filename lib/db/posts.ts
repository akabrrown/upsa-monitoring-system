import { createServiceClient } from '@/lib/supabase/server';
import type { Post } from '@/types';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '@/lib/constants';

export async function getPostsByOrg(
  orgId: string,
  opts: { platform?: string; limit?: number; offset?: number } = {},
): Promise<{ posts: Post[]; total: number; has_more: boolean }> {
  const supabase = createServiceClient();
  const limit = Math.min(opts.limit ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const offset = opts.offset ?? 0;

  // Get handle IDs for this org
  let handlesQuery = supabase
    .from('social_handles')
    .select('id')
    .eq('org_id', orgId);

  if (opts.platform) {
    handlesQuery = handlesQuery.eq('platform', opts.platform);
  }

  const { data: handles, error: handlesError } = await handlesQuery;
  if (handlesError) throw new Error(`Handles query failed: ${handlesError.message}`);
  if (!handles?.length) return { posts: [], total: 0, has_more: false };

  const handleIds = handles.map((h: any) => h.id);

  const { data: posts, error, count } = await supabase
    .from('posts')
    .select('*', { count: 'exact' })
    .in('handle_id', handleIds)
    .order('published_at', { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);

  if (error) throw new Error(`Posts query failed: ${error.message}`);

  return {
    posts: posts ?? [],
    total: count ?? 0,
    has_more: (count ?? 0) > offset + limit,
  };
}

export async function getLatestPosts(limit = 20): Promise<
  Array<Post & { platform: string; org_name: string; org_slug: string; handle: string | null }>
> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      social_handles(
        platform,
        handle,
        organizations(name, slug)
      )
    `)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) throw new Error(`Latest posts query failed: ${error.message}`);

  return (data ?? []).map((p: any) => {
    const sh = p.social_handles as {
      platform: string;
      handle: string | null;
      organizations: { name: string; slug: string };
    } | null;
    return {
      ...p,
      platform: sh?.platform ?? '',
      handle: sh?.handle ?? null,
      org_name: sh?.organizations?.name ?? '',
      org_slug: sh?.organizations?.slug ?? '',
    };
  });
}

export async function getUnnotifiedPosts(limit = 100): Promise<
  Array<Post & { platform: string; org_id: string }>
> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('posts')
    .select('*, social_handles(platform, org_id)')
    .eq('is_notified', false)
    .order('scraped_at', { ascending: true })
    .limit(limit);

  if (error) throw new Error(`Unnotified posts query failed: ${error.message}`);

  return (data ?? []).map((p: any) => ({
    ...p,
    platform: (p.social_handles as { platform: string } | null)?.platform ?? '',
    org_id: (p.social_handles as { org_id: string } | null)?.org_id ?? '',
  }));
}

export async function markPostsNotified(postIds: string[]): Promise<void> {
  if (!postIds.length) return;
  const supabase = createServiceClient();

  const { error } = await supabase
    .from('posts')
    .update({ is_notified: true })
    .in('id', postIds);

  if (error) throw new Error(`Failed to mark posts notified: ${error.message}`);
}

export async function upsertPost(post: {
  handle_id: string;
  platform_post_id: string;
  url?: string;
  content?: string;
  media_urls?: string[];
  post_type?: string;
  published_at?: string;
}): Promise<{ isNew: boolean }> {
  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from('posts')
    .select('id')
    .eq('handle_id', post.handle_id)
    .eq('platform_post_id', post.platform_post_id)
    .single();

  if (existing) return { isNew: false };

  const { error } = await supabase.from('posts').insert(post);
  if (error) throw new Error(`Failed to insert post: ${error.message}`);

  return { isNew: true };
}

export async function getExistingPostIds(handleId: string): Promise<Set<string>> {
  const supabase = createServiceClient();

  const { data } = await supabase
    .from('posts')
    .select('platform_post_id')
    .eq('handle_id', handleId)
    .order('scraped_at', { ascending: false })
    .limit(200);

  return new Set((data ?? []).map((p: any) => p.platform_post_id));
}
