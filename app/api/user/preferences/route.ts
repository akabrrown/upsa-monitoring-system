import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserById, updatePreferences } from '@/lib/db/users';
import { log } from '@/lib/logger';
import { DEFAULT_PREFERENCES } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userData = await getUserById(user.id);
    
    return NextResponse.json({ 
      preferences: userData?.preferences ?? DEFAULT_PREFERENCES 
    });
  } catch (error) {
    log('error', 'Failed to fetch preferences', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    await updatePreferences(user.id, body);

    const updatedUser = await getUserById(user.id);
    return NextResponse.json({ preferences: updatedUser?.preferences });
  } catch (error) {
    log('error', 'Failed to update preferences', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
