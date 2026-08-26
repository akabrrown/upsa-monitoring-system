import { NextResponse } from 'next/server';
import { getOrgBySlug } from '@/lib/db/organizations';
import { getPostsByOrg } from '@/lib/db/posts';
import { log } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const { slug } = await params;
    const org = await getOrgBySlug(slug);
    
    if (!org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    const { posts, total, has_more } = await getPostsByOrg(org.id, {
      platform,
      limit,
      offset
    });

    return NextResponse.json({
      organization: org,
      posts,
      total,
      has_more,
      offset,
      limit
    });
  } catch (error) {
    const { slug } = await params;
    log('error', `Failed to fetch posts for ${slug}`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
