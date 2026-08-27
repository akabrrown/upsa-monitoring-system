import { createServiceClient } from '@/lib/supabase/server';
import type { OrganizationWithStats, Organization } from '@/types';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '@/lib/constants';

export async function getOrganizations(): Promise<OrganizationWithStats[]> {
  const supabase = createServiceClient();

  const { data: orgs, error: orgsError } = await supabase
    .from('organizations')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (orgsError) throw new Error(`Failed to fetch organizations: ${orgsError.message}`);
  if (!orgs?.length) return [];

  const { data: handles, error: handlesError } = await supabase
    .from('social_handles')
    .select('*, posts(count)')
    .eq('is_active', true)
    .in('org_id', orgs.map((o: any) => o.id));

  if (handlesError) throw new Error(`Failed to fetch handles: ${handlesError.message}`);

  return orgs.map((org: any) => {
    const orgHandles = (handles ?? [])
      .filter((h: any) => h.org_id === org.id)
      .map((h: any) => ({
        ...h,
        post_count: (h.posts as { count: number }[])?.[0]?.count ?? 0,
      }));

    const totalPosts = orgHandles.reduce((sum: number, h: any) => sum + h.post_count, 0);
    const latestPostAt = orgHandles
      .map((h: any) => h.last_post_at)
      .filter(Boolean)
      .sort()
      .at(-1) ?? null;

    return {
      ...org,
      social_handles: orgHandles,
      total_posts: totalPosts,
      latest_post_at: latestPostAt,
    };
  });
}

export async function getOrgBySlug(slug: string): Promise<OrganizationWithStats | null> {
  const supabase = createServiceClient();

  const { data: org, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error || !org) return null;

  const { data: handles } = await supabase
    .from('social_handles')
    .select('*, posts(count)')
    .eq('org_id', org.id)
    .eq('is_active', true);

  const orgHandles = (handles ?? []).map((h: any) => ({
    ...h,
    post_count: (h.posts as { count: number }[])?.[0]?.count ?? 0,
  }));

  const totalPosts = orgHandles.reduce((sum: number, h: any) => sum + h.post_count, 0);
  const latestPostAt = orgHandles
    .map((h: any) => h.last_post_at)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null;

  return {
    ...org,
    social_handles: orgHandles,
    total_posts: totalPosts,
    latest_post_at: latestPostAt,
  };
}

export async function getSystemStats(): Promise<{
  orgCount: number;
  handleCount: number;
  postCount: number;
  notifiedCount: number;
}> {
  const supabase = createServiceClient();

  const [orgs, handles, posts] = await Promise.all([
    supabase.from('organizations').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('social_handles').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('posts').select('*', { count: 'exact', head: true }),
  ]);

  return {
    orgCount: orgs.count ?? 0,
    handleCount: handles.count ?? 0,
    postCount: posts.count ?? 0,
    notifiedCount: 0,
  };
}

export async function getAllHandles() {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('social_handles')
    .select('*, organizations(name, slug, logo_url, category)')
    .eq('is_active', true)
    .order('failure_count', { ascending: false });

  if (error) throw new Error(`Failed to fetch handles: ${error.message}`);
  return data ?? [];
}
