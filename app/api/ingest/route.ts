import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { INGEST_API_KEY } from '@/lib/constants';
import { diffPosts } from '@/lib/diff-engine';
import { upsertPost } from '@/lib/db/posts';
import { log } from '@/lib/logger';
import type { IngestRequest } from '@/types';

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${INGEST_API_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as IngestRequest;
    
    if (!body.platform || !body.handle || !Array.isArray(body.posts)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const supabase = createServiceClient();
    
    // Find the handle
    const { data: handle, error: handleError } = await supabase
      .from('social_handles')
      .select('id, last_post_at')
      .eq('platform', body.platform)
      .eq('handle', body.handle)
      .single();

    if (handleError || !handle) {
      return NextResponse.json({ error: `Handle not found: ${body.platform}/${body.handle}` }, { status: 404 });
    }

    // Convert to ScrapedPost format for diff engine
    const scrapedPosts = body.posts.map(p => ({
      id: p.id,
      url: p.url,
      content: p.content,
      publishedAt: new Date(p.published_at),
      mediaUrls: p.media_urls || []
    }));

    // Diff
    const { newPosts } = await diffPosts(handle.id, handle.last_post_at, scrapedPosts);
    
    let savedCount = 0;
    for (const post of newPosts) {
      const { isNew } = await upsertPost({
        handle_id: handle.id,
        platform_post_id: post.id,
        url: post.url,
        content: post.content,
        media_urls: post.mediaUrls,
        published_at: post.publishedAt.toISOString(),
      });
      if (isNew) savedCount++;
    }

    if (newPosts.length > 0) {
      await supabase
        .from('social_handles')
        .update({
          last_checked_at: new Date().toISOString(),
          last_post_at: newPosts[newPosts.length - 1].publishedAt.toISOString()
        })
        .eq('id', handle.id);
    }

    log('info', `Ingest completed for ${body.platform}/${body.handle}. Received: ${body.posts.length}, New: ${savedCount}`);

    return NextResponse.json({
      received: body.posts.length,
      new: savedCount,
      existing: body.posts.length - savedCount
    });

  } catch (error) {
    log('error', 'Ingest API failed', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
