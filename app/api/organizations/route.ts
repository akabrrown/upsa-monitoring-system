import { NextResponse } from 'next/server';
import { getOrganizations } from '@/lib/db/organizations';
import { log } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const orgs = await getOrganizations();
    return NextResponse.json({ organizations: orgs });
  } catch (error) {
    log('error', 'Failed to fetch organizations api', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
