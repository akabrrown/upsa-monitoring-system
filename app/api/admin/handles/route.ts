import { NextResponse } from 'next/server';
import { getAllHandles } from '@/lib/db/organizations';
import { log } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Very basic auth check for admin endpoints
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const handles = await getAllHandles();
    return NextResponse.json({ handles });
  } catch (error) {
    log('error', 'Failed to fetch admin handles', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
