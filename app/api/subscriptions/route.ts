import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserSubscriptions, subscribe, unsubscribe } from '@/lib/db/subscriptions';
import { log } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscriptions = await getUserSubscriptions(user.id);
    return NextResponse.json({ subscriptions });
  } catch (error) {
    log('error', 'Failed to fetch subscriptions', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { org_id, platform } = await request.json();
    if (!org_id) {
      return NextResponse.json({ error: 'org_id is required' }, { status: 400 });
    }

    await subscribe(user.id, org_id, platform);
    return NextResponse.json({ success: true });
  } catch (error) {
    log('error', 'Failed to subscribe', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { org_id, platform } = await request.json();
    if (!org_id) {
      return NextResponse.json({ error: 'org_id is required' }, { status: 400 });
    }

    await unsubscribe(user.id, org_id, platform);
    return NextResponse.json({ success: true });
  } catch (error) {
    log('error', 'Failed to unsubscribe', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
