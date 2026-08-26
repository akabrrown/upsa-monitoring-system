import type { ScrapedPost } from '@/types';
import { IMGINN_MIRRORS, SCRAPE_TIMEOUT_MS, MAX_POSTS_PER_SCRAPE } from '@/lib/constants';
import { log } from '@/lib/logger';

function parseImginnHtml(html: string, username: string): ScrapedPost[] {
  const posts: ScrapedPost[] = [];

  // Extract post shortcodes from href="/p/SHORTCODE/"
  const shortcodeRegex = /href="\/p\/([a-zA-Z0-9_-]{5,20})\/"/g;
  const matches = [...html.matchAll(shortcodeRegex)];
  const uniqueShortcodes = [...new Set(matches.map((m) => m[1]))].slice(
    0,
    MAX_POSTS_PER_SCRAPE,
  );

  if (!uniqueShortcodes.length) {
    // Try alternate pattern
    const altRegex = /instagram\.com\/p\/([a-zA-Z0-9_-]+)/g;
    const altMatches = [...html.matchAll(altRegex)];
    const altCodes = [...new Set(altMatches.map((m) => m[1]))].slice(0, MAX_POSTS_PER_SCRAPE);
    uniqueShortcodes.push(...altCodes);
  }

  // Extract captions where available
  const captionRegex = /alt="([^"]{10,}?)"/g;
  const captions = [...html.matchAll(captionRegex)].map((m) => m[1] ?? '');

  // Extract image URLs
  const imgRegex = /src="(https:\/\/[^"]*(?:instagram|cdninstagram|fbcdn)[^"]*\.(?:jpg|jpeg|png|webp)[^"]*)"/gi;
  const imgUrls = [...html.matchAll(imgRegex)].map((m) => m[1] ?? '');

  uniqueShortcodes.forEach((shortcode, idx) => {
    posts.push({
      id: shortcode,
      url: `https://www.instagram.com/p/${shortcode}/`,
      content: captions[idx] ?? '',
      publishedAt: new Date(),
      mediaUrls: imgUrls[idx] ? [imgUrls[idx]] : [],
      postType: 'image',
    });
  });

  return posts;
}

function parseDumporHtml(html: string, username: string): ScrapedPost[] {
  const posts: ScrapedPost[] = [];

  const shortcodeRegex = /\/post\/([a-zA-Z0-9_-]{5,20})\//g;
  const matches = [...html.matchAll(shortcodeRegex)];
  const uniqueShortcodes = [...new Set(matches.map((m) => m[1]))].slice(
    0,
    MAX_POSTS_PER_SCRAPE,
  );

  uniqueShortcodes.forEach((shortcode) => {
    posts.push({
      id: shortcode,
      url: `https://www.instagram.com/p/${shortcode}/`,
      content: '',
      publishedAt: new Date(),
      mediaUrls: [],
      postType: 'image',
    });
  });

  return posts;
}

export async function scrapeImginn(username: string): Promise<ScrapedPost[]> {
  const cleanUsername = username.replace('@', '').toLowerCase();
  const errors: string[] = [];

  // Try imginn
  for (const mirror of IMGINN_MIRRORS) {
    try {
      const url =
        mirror.includes('imginn')
          ? `${mirror}/${cleanUsername}/`
          : mirror.includes('dumpor')
          ? `${mirror}/profile/${cleanUsername}/`
          : `${mirror}/${cleanUsername}/`;

      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
          Accept: 'text/html,application/xhtml+xml,*/*',
          'Accept-Language': 'en-US,en;q=0.9',
          Referer: 'https://www.google.com/',
        },
        signal: AbortSignal.timeout(SCRAPE_TIMEOUT_MS),
      });

      if (!response.ok) {
        errors.push(`${mirror}: HTTP ${response.status}`);
        continue;
      }

      const html = await response.text();
      const parser = mirror.includes('dumpor') ? parseDumporHtml : parseImginnHtml;
      const posts = parser(html, cleanUsername);

      if (!posts.length) {
        errors.push(`${mirror}: No posts found`);
        continue;
      }

      log('info', `Imginn scraped ${cleanUsername} from ${mirror}`, { count: posts.length });
      return posts;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${mirror}: ${msg}`);
      log('warn', `Imginn mirror ${mirror} failed for ${cleanUsername}`, msg);
    }
  }

  throw new Error(`All Imginn mirrors failed for ${cleanUsername}: ${errors.join(' | ')}`);
}
