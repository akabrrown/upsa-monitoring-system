import type { ScrapedPost } from '@/types';
import { NITTER_INSTANCES, SCRAPE_TIMEOUT_MS, MAX_POSTS_PER_SCRAPE } from '@/lib/constants';
import { log } from '@/lib/logger';

interface RssItem {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  description?: string;
  'media:content'?: { $: { url: string } };
}

function parseNitterRss(xml: string): ScrapedPost[] {
  const items: ScrapedPost[] = [];

  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);

  for (const match of itemMatches) {
    const block = match[1] ?? '';

    const guid = block.match(/<guid[^>]*>(.*?)<\/guid>/)?.[1]?.trim() ?? '';
    const link = block.match(/<link>(.*?)<\/link>/)?.[1]?.trim() ?? '';
    const title = block.match(/<title>(.*?)<\/title>/)?.[1]?.trim() ?? '';
    const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1]?.trim() ?? '';
    const description = block.match(/<description>([\s\S]*?)<\/description>/)?.[1]?.trim() ?? '';

    // Strip HTML tags from description
    const content = description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    // Extract media URLs from description img tags
    const mediaUrls: string[] = [];
    const imgMatches = description.matchAll(/src="([^"]+)"/g);
    for (const img of imgMatches) {
      if (img[1]) mediaUrls.push(img[1]);
    }

    const id = guid || link;
    if (!id) continue;

    let publishedAt = new Date();
    try {
      if (pubDate) publishedAt = new Date(pubDate);
    } catch {
      // use current date
    }

    items.push({
      id,
      url: link || `https://x.com/i/status/${id}`,
      content: `${title}\n${content}`.trim(),
      publishedAt,
      mediaUrls,
      postType: 'tweet',
    });

    if (items.length >= MAX_POSTS_PER_SCRAPE) break;
  }

  return items;
}

import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

function getAgent() {
  const proxyUrl = process.env.PROXY_URL;
  if (!proxyUrl) return undefined;
  return new HttpsProxyAgent(proxyUrl);
}

export async function scrapeNitter(username: string): Promise<ScrapedPost[]> {
  const errors: string[] = [];
  const agent = getAgent();

  for (const instance of NITTER_INSTANCES) {
    try {
      const rssUrl = `${instance}/${username}/rss`;
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'application/rss+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(SCRAPE_TIMEOUT_MS) as any,
        agent,
      });

      if (!response.ok) {
        errors.push(`${instance}: HTTP ${response.status}`);
        continue;
      }

      const xml = await response.text();
      if (!xml.includes('<item>')) {
        errors.push(`${instance}: No items in feed`);
        continue;
      }

      const posts = parseNitterRss(xml);
      log('info', `Nitter scraped ${username} from ${instance}`, { count: posts.length });
      return posts;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${instance}: ${msg}`);
      log('warn', `Nitter instance ${instance} failed for ${username}`, msg);
    }
  }

  throw new Error(`All Nitter instances failed for ${username}: ${errors.join(' | ')}`);
}
