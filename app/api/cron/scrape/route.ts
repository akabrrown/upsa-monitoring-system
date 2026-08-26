import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { CRON_SECRET } from '@/lib/constants';
import { getAllHandles } from '@/lib/db/organizations';
import { scrapeNitter } from '@/lib/scrapers/nitter';
import { scrapeImginn } from '@/lib/scrapers/imginn';
import { scrapeRSS } from '@/lib/scrapers/rss';
import { scrapeFacebook } from '@/lib/scrapers/facebook';
import { diffPosts } from '@/lib/diff-engine';
import { upsertPost } from '@/lib/db/posts';
import { log } from '@/lib/logger';
import type { ScrapedPost } from '@/types';

export const maxDuration = 60; // Set maximum Vercel function execution time
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // 1. Verify Auth
  const authHeader = request.headers.get('authorization');
  if (process.env.NODE_ENV !== 'development' && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  log('info', 'Starting cron scrape job');
  const supabase = createServiceClient();
  const startTime = Date.now();
  
  // 2. Fetch Handles
  let handles;
  try {
    handles = await getAllHandles();
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch handles' }, { status: 500 });
  }

  // Filter out those that are failing too much (can be managed by admin)
  const activeHandles = handles.filter((h: any) => h.failure_count < 10);
  
  const results = [];
  let totalScraped = 0;
  let totalNew = 0;

  // 3. Scrape sequentially to avoid overwhelming memory/network in lambda
  for (const handle of activeHandles) {
    try {
      if (!handle.handle && !handle.url) continue;
      
      let scrapedPosts: ScrapedPost[] = [];
      
      // Dispatch to specific scraper
      switch (handle.scrape_method) {
        case 'nitter':
          if (handle.handle) scrapedPosts = await scrapeNitter(handle.handle);
          break;
        case 'imginn':
          if (handle.handle) scrapedPosts = await scrapeImginn(handle.handle);
          break;
        case 'rss':
          if (handle.url) scrapedPosts = await scrapeRSS(handle.url);
          break;
        case 'facebook-rss':
          if (handle.url) scrapedPosts = await scrapeFacebook(handle.url);
          break;
        case 'tiktok-api':
        case 'direct':
        case 'skip':
          // Handled externally or skipped
          continue;
        default:
          log('warn', `Unknown scrape method ${handle.scrape_method} for handle ${handle.id}`);
          continue;
      }

      totalScraped += scrapedPosts.length;

      // 4. Diff Engine
      const { newPosts } = await diffPosts(handle.id, handle.last_post_at, scrapedPosts);
      
      // 5. Store new posts
      let savedCount = 0;
      for (const post of newPosts) {
        const { isNew } = await upsertPost({
          handle_id: handle.id,
          platform_post_id: post.id,
          url: post.url,
          content: post.content,
          media_urls: post.mediaUrls,
          post_type: post.postType,
          published_at: post.publishedAt.toISOString(),
        });
        
        if (isNew) savedCount++;
      }

      totalNew += savedCount;

      // 6. Update Handle Metadata
      await supabase
        .from('social_handles')
        .update({
          last_checked_at: new Date().toISOString(),
          last_post_at: newPosts.length > 0 ? newPosts[newPosts.length - 1].publishedAt.toISOString() : handle.last_post_at,
          failure_count: 0 // reset on success
        })
        .eq('id', handle.id);

      results.push({
        handle: handle.handle || handle.url,
        platform: handle.platform,
        scraped: scrapedPosts.length,
        new: savedCount
      });

    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('error', `Scrape failed for handle ${handle.id} (${handle.platform})`, msg);
      
      // Increment failure count
      await supabase
        .from('social_handles')
        .update({ failure_count: handle.failure_count + 1 })
        .eq('id', handle.id);
        
      results.push({
        handle: handle.handle || handle.url,
        platform: handle.platform,
        error: msg
      });
    }
  }

  const durationMs = Date.now() - startTime;
  log('info', `Cron scrape job completed in ${durationMs}ms. Scraped: ${totalScraped}, New: ${totalNew}`);

  return NextResponse.json({
    scraped: totalScraped,
    new: totalNew,
    durationMs,
    results,
    timestamp: new Date().toISOString()
  });
}
