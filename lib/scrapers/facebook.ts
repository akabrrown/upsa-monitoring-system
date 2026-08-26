import { ApifyClient } from 'apify-client';
import { log } from '@/lib/logger';
import type { ScrapedPost } from '@/types';

export async function scrapeFacebook(pageUrl: string): Promise<ScrapedPost[]> {
  const apifyToken = process.env.APIFY_API_TOKEN;
  if (!apifyToken) {
    throw new Error('APIFY_API_TOKEN is not set in environment variables');
  }

  // Extract the page name or ID from the URL or handle
  let pageName = '';
  try {
    if (pageUrl.startsWith('http')) {
      const url = new URL(pageUrl);
      if (url.searchParams.has('id')) {
        pageName = url.searchParams.get('id') || '';
      } else {
        const parts = url.pathname.split('/').filter(Boolean);
        pageName = parts[parts.length - 1] || '';
      }
    } else {
      pageName = pageUrl;
    }
  } catch (err) {
    pageName = pageUrl.split('/').pop()?.split('?')[0] || '';
  }

  if (!pageName) {
    throw new Error(`Could not extract page name from: ${pageUrl}`);
  }

  // Use the profile ID directly if it's numeric, otherwise use the username
  const targetUrl = /^\d+$/.test(pageName) 
    ? `https://www.facebook.com/profile.php?id=${pageName}`
    : `https://www.facebook.com/${pageName}`;

  const client = new ApifyClient({ token: apifyToken });

  try {
    const run = await client.actor('apify/facebook-posts-scraper').call({
      startUrls: [{ url: targetUrl }],
      resultsLimit: 5,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    const posts: ScrapedPost[] = items.map((item: any) => {
      // Extract high quality images from the media array if available
      const mediaUrls = (item.media || []).map((m: any) => m.photo_image?.uri || m.thumbnail || m.url).filter(Boolean);
      
      return {
        id: item.postId || item.url || String(Date.now()),
        url: item.url,
        content: item.text || '',
        publishedAt: item.time ? new Date(item.time) : new Date(),
        mediaUrls,
        postType: 'facebook_post'
      };
    });

    log('info', `Apify scraped ${pageName} from Facebook`, { count: posts.length });
    return posts;

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('error', `Apify Facebook scrape failed for ${pageName}`, msg);
    throw new Error(`Apify Facebook scrape failed for ${pageName}: ${msg}`);
  }
}
