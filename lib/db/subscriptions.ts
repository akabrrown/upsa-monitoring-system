import { createServiceClient } from '@/lib/supabase/server';
import type { Subscription } from '@/types';

export async function getUserSubscriptions(userId: string): Promise<Subscription[]> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId);

  if (error) throw new Error(`Failed to fetch subscriptions: ${error.message}`);
  return data ?? [];
}

export async function subscribe(
  userId: string,
  orgId: string,
  platform?: string,
): Promise<void> {
  const supabase = createServiceClient();

  const { error } = await supabase.from('subscriptions').upsert(
    { user_id: userId, org_id: orgId, platform: platform ?? null },
    { onConflict: 'user_id,org_id' },
  );

  if (error) throw new Error(`Failed to subscribe: ${error.message}`);
}

export async function unsubscribe(
  userId: string,
  orgId: string,
  platform?: string,
): Promise<void> {
  const supabase = createServiceClient();

  let query = supabase
    .from('subscriptions')
    .delete()
    .eq('user_id', userId)
    .eq('org_id', orgId);

  if (platform) {
    query = query.eq('platform', platform);
  }

  const { error } = await query;
  if (error) throw new Error(`Failed to unsubscribe: ${error.message}`);
}

export async function getSubscribersForPost(
  orgId: string,
  platform: string,
): Promise<
  Array<{
    user_id: string;
    email: string | null;
    push_token: string | null;
    preferences: Record<string, unknown>;
  }>
> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('subscriptions')
    .select('user_id, users(email, push_token, preferences)')
    .eq('org_id', orgId)
    .or(`platform.eq.${platform},platform.is.null`);

  if (error) throw new Error(`Failed to fetch subscribers: ${error.message}`);

  return (data ?? []).map((s: any) => {
    const u = s.users as {
      email: string | null;
      push_token: string | null;
      preferences: Record<string, unknown>;
    } | null;
    return {
      user_id: s.user_id,
      email: u?.email ?? null,
      push_token: u?.push_token ?? null,
      preferences: u?.preferences ?? {},
    };
  });
}
