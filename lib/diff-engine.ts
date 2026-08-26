import type { ScrapedPost, DiffResult } from '@/types';
import { getExistingPostIds } from '@/lib/db/posts';
import { POST_RETENTION_DAYS } from '@/lib/constants';

export async function diffPosts(
  handleId: string,
  lastPostAt: string | null,
  scrapedPosts: ScrapedPost[]
): Promise<DiffResult> {
  // Fetch up to the last 200 post IDs for this handle to check against
  const existingIds = await getExistingPostIds(handleId);

  // The cutoff time based on the handle's last_post_at. 
  // If we have a last_post_at, we ignore anything older than an hour before it (buffer).
  // If not, we fall back to the max retention days cutoff.
  const lastPostTime = lastPostAt ? new Date(lastPostAt).getTime() : 0;
  const cutoffTime = lastPostTime > 0 
    ? lastPostTime - (60 * 60 * 1000) 
    : Date.now() - (POST_RETENTION_DAYS * 24 * 60 * 60 * 1000);

  const newPosts: ScrapedPost[] = [];
  const existingPosts: ScrapedPost[] = [];

  for (const post of scrapedPosts) {
    const postTime = post.publishedAt.getTime();
    
    // It is existing if we've seen the ID
    const isKnown = existingIds.has(post.id);
    
    // It is too old if it's older than our cutoff time
    const isTooOld = postTime < cutoffTime;

    if (!isKnown && !isTooOld) {
      newPosts.push(post);
      // add to set so we don't duplicate within the same batch
      existingIds.add(post.id);
    } else {
      existingPosts.push(post);
    }
  }

  // Sort new posts chronologically (oldest first) so we notify in order
  newPosts.sort((a, b) => a.publishedAt.getTime() - b.publishedAt.getTime());

  return { newPosts, existingPosts };
}
