import { createServiceClient } from '@/lib/supabase/server';
import type { User, UserPreferences } from '@/types';
import { DEFAULT_PREFERENCES } from '@/types';
import { safeJson } from '@/lib/utils';

export async function getUserById(userId: string): Promise<User | null> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;

  return {
    ...data,
    preferences: safeJson<UserPreferences>(data.preferences, DEFAULT_PREFERENCES),
  };
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !data) return null;

  return {
    ...data,
    preferences: safeJson<UserPreferences>(data.preferences, DEFAULT_PREFERENCES),
  };
}

export async function upsertUser(user: {
  id: string;
  email?: string;
  preferences?: Partial<UserPreferences>;
}): Promise<void> {
  const supabase = createServiceClient();

  const { error } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email,
      preferences: { ...DEFAULT_PREFERENCES, ...user.preferences },
    },
    { onConflict: 'id' },
  );

  if (error) throw new Error(`Failed to upsert user: ${error.message}`);
}

export async function updatePreferences(
  userId: string,
  preferences: Partial<UserPreferences>,
): Promise<void> {
  const supabase = createServiceClient();

  // Merge with existing preferences
  const { data: existing } = await supabase
    .from('users')
    .select('preferences')
    .eq('id', userId)
    .single();

  const current = safeJson<UserPreferences>(existing?.preferences, DEFAULT_PREFERENCES);
  const merged = { ...current, ...preferences };

  const { error } = await supabase
    .from('users')
    .update({ preferences: merged })
    .eq('id', userId);

  if (error) throw new Error(`Failed to update preferences: ${error.message}`);
}

export async function updatePushToken(userId: string, token: string): Promise<void> {
  const supabase = createServiceClient();

  const { error } = await supabase
    .from('users')
    .update({ push_token: token })
    .eq('id', userId);

  if (error) throw new Error(`Failed to update push token: ${error.message}`);
}
