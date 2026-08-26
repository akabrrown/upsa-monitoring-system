import Parser from 'rss-parser';
import type { ScrapedPost } from '@/types';
import { SCRAPE_TIMEOUT_MS, MAX_POSTS_PER_SCRAPE } from '@/lib/constants';
import { log } from '@/lib/logger';

const parser = new Parser({
  timeout: SCRAPE_TIMEOUT_MS,
  headers: {
    'User-Agent': 'UPSA-Monitor/1.0 (https://voiceofupsa.com)',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['content:encoded', 'contentEncoded'],
      ['enclosure', 'enclosure'],
    ],
  },
});

import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

function getAgent() {
  const proxyUrl = process.env.PROXY_URL;
  if (!proxyUrl) return undefined;
  return new HttpsProxyAgent(proxyUrl);
}

export async function scrapeRSS(feedUrl: string): Promise<ScrapedPost[]> {
  const errors: string[] = [];
  const agent = getAgent();
  
  // Clean up URL just in case
  const baseUrl = feedUrl.replace(/\/$/, '');
  
  // List of potential feed URLs if the base one fails and it looks like a root URL
  const urlsToTry = [feedUrl];
  
  if (!feedUrl.endsWith('.xml') && !feedUrl.endsWith('feed') && !feedUrl.endsWith('rss') && !feedUrl.includes('action=')) {
    urlsToTry.push(
      `${baseUrl}/feed`,
      `${baseUrl}/rss`,
      `${baseUrl}/feed.xml`,
      `${baseUrl}/index.xml`
    );
  }

  for (const url of urlsToTry) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'UPSA-Monitor/1.0 (https://voiceofupsa.com)',
          Accept: 'application/rss+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(SCRAPE_TIMEOUT_MS) as any,
        agent
      });

      if (!response.ok) {
        throw new Error(`Status code ${response.status}`);
      }

      const xml = await response.text();
      const feed = await parser.parseString(xml);
      
      if (!feed.items || feed.items.length === 0) {
        errors.push(`No items found at ${url}`);
        continue;
      }

      const posts: ScrapedPost[] = feed.items.slice(0, MAX_POSTS_PER_SCRAPE).map((item: any) => {
        // Extract media URL if present
        const mediaUrls: string[] = [];
        
        if (item.enclosure?.url) {
          mediaUrls.push(item.enclosure.url);
        } else if (item.mediaContent?.$?.url) {
          mediaUrls.push(item.mediaContent.$.url);
        }

        // Try to extract an image from HTML content if no direct media enclosure
        const contentHtml = item.contentEncoded || item.content || item.description || '';
        if (mediaUrls.length === 0 && contentHtml) {
          const imgMatch = contentHtml.match(/<img[^>]+src="([^">]+)"/);
          if (imgMatch && imgMatch[1]) {
            mediaUrls.push(imgMatch[1]);
          }
        }

        // Strip HTML from text
        const cleanContent = contentHtml
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        const id = item.guid || item.id || item.link || item.title || String(Date.now());
        
        return {
          id,
          url: item.link || url,
          content: `${item.title ? `${item.title}\n\n` : ''}${cleanContent}`.trim(),
          publishedAt: item.pubDate || item.isoDate ? new Date(item.pubDate || item.isoDate!) : new Date(),
          mediaUrls,
          postType: 'article'
        };
      });

      log('info', `RSS scraped ${url}`, { count: posts.length });
      return posts;
      
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${url}: ${msg}`);
      log('warn', `RSS parse failed for ${url}`, msg);
    }
  }

  throw new Error(`Failed to scrape RSS feed for ${feedUrl}: ${errors.join(' | ')}`);
}
