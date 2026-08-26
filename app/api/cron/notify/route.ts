import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { CRON_SECRET, NOTIFY_BATCH_SIZE } from '@/lib/constants';
import { isQuietHours } from '@/lib/utils';
import { getUnnotifiedPosts, markPostsNotified } from '@/lib/db/posts';
import { getSubscribersForPost } from '@/lib/db/subscriptions';
import { sendEmailNotification } from '@/lib/notifications/email';
import { sendTelegramNotification } from '@/lib/notifications/telegram';
import { sendDiscordNotification } from '@/lib/notifications/discord';
import { sendPushNotification } from '@/lib/notifications/push';
import { log } from '@/lib/logger';
import type { Organization, SocialHandle } from '@/types';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  log('info', 'Starting cron notify job');
  const supabase = createServiceClient();
  const startTime = Date.now();

  try {
    // 1. Get batch of unnotified posts
    const posts = await getUnnotifiedPosts(NOTIFY_BATCH_SIZE);
    if (!posts.length) {
      return NextResponse.json({ processed: 0, message: 'No pending posts' });
    }

    const processedPostIds: string[] = [];
    const results = [];

    // Cache orgs and handles to avoid n+1 queries
    const orgMap = new Map<string, Organization>();
    const handleMap = new Map<string, SocialHandle>();

    for (const post of posts) {
      // Fetch related org/handle if not cached
      if (!handleMap.has(post.handle_id)) {
        const { data } = await supabase.from('social_handles').select('*').eq('id', post.handle_id).single();
        if (data) handleMap.set(data.id, data);
      }
      
      const handle = handleMap.get(post.handle_id);
      if (!handle) continue;

      if (!orgMap.has(handle.org_id)) {
        const { data } = await supabase.from('organizations').select('*').eq('id', handle.org_id).single();
        if (data) orgMap.set(data.id, data);
      }

      const org = orgMap.get(handle.org_id);
      if (!org) continue;

      // 2. Get subscribers for this org + platform
      const subscribers = await getSubscribersForPost(org.id, post.platform);

      for (const sub of subscribers) {
        const prefs = sub.preferences as any;
        
        // Check quiet hours
        if (isQuietHours(prefs.quiet_hours)) {
          // We don't queue these individually in this V1, we just skip them. 
          // For a true digest, we'd log them to a digest_queue table.
          continue;
        }

        // Check digest mode (only processing instant here)
        if (prefs.digest_mode !== 'instant') {
          continue;
        }

        // Email
        if (prefs.email_enabled && sub.email) {
          try {
            await sendEmailNotification(sub.email, post, org, handle);
            results.push({ user: sub.user_id, channel: 'email', status: 'sent' });
          } catch (e) {
             results.push({ user: sub.user_id, channel: 'email', status: 'error', error: String(e) });
          }
        }

        // Push
        if (prefs.push_enabled && sub.push_token) {
          try {
            await sendPushNotification(sub.push_token, post, org, handle);
            results.push({ user: sub.user_id, channel: 'push', status: 'sent' });
          } catch (e) {
            results.push({ user: sub.user_id, channel: 'push', status: 'error', error: String(e) });
          }
        }

        // Telegram
        if (prefs.telegram_enabled && prefs.telegram_chat_id) {
           try {
            await sendTelegramNotification(prefs.telegram_chat_id, post, org, handle);
            results.push({ user: sub.user_id, channel: 'telegram', status: 'sent' });
          } catch (e) {
            results.push({ user: sub.user_id, channel: 'telegram', status: 'error', error: String(e) });
          }
        }

        // Discord
        if (prefs.discord_enabled && prefs.discord_webhook_url) {
           try {
            await sendDiscordNotification(prefs.discord_webhook_url, post, org, handle);
            results.push({ user: sub.user_id, channel: 'discord', status: 'sent' });
          } catch (e) {
            results.push({ user: sub.user_id, channel: 'discord', status: 'error', error: String(e) });
          }
        }
      }

      processedPostIds.push(post.id);
    }

    // 3. Mark posts as notified
    await markPostsNotified(processedPostIds);

    const durationMs = Date.now() - startTime;
    log('info', `Notify cron completed in ${durationMs}ms`, { processed: processedPostIds.length });

    return NextResponse.json({
      processed: processedPostIds.length,
      durationMs,
      results
    });

  } catch (error) {
    log('error', 'Notify cron failed', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
