import webpush from 'web-push';
import type { Post, Organization, SocialHandle } from '@/types';
import { log } from '@/lib/logger';
import { PLATFORM_CONFIG } from '@/lib/constants';

// Configure Web Push with VAPID keys
if (process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
  try {
    webpush.setVapidDetails(
      'mailto:admin@voiceofupsa.com',
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
  } catch (err) {
    console.warn('Failed to configure web-push VAPID details (likely invalid key length). Push notifications will not work.');
  }
}

export async function sendPushNotification(
  pushToken: string,
  post: Post,
  org: Organization,
  handle: SocialHandle
): Promise<void> {
  if (!process.env.VAPID_PRIVATE_KEY) {
    log('warn', 'VAPID keys not configured. Skipping push notification.');
    return;
  }

  let subscription: webpush.PushSubscription;
  try {
    subscription = JSON.parse(pushToken);
  } catch (err) {
    throw new Error('Invalid push token format');
  }

  const platformName = PLATFORM_CONFIG[handle.platform]?.label ?? handle.platform;
  
  const rawContent = post.content ?? `New update on ${platformName}`;
  const truncatedContent = rawContent.length > 100 
    ? `${rawContent.slice(0, 100)}...` 
    : rawContent;

  const payload = JSON.stringify({
    title: `${org.name} - New Post`,
    body: truncatedContent,
    icon: org.logo_url ?? '/icon-192x192.png',
    badge: '/badge-72x72.png',
    data: { 
      url: post.url ?? handle.url,
      postId: post.id 
    }
  });

  try {
    await webpush.sendNotification(subscription, payload);
    log('info', `Push notification sent for post ${post.id}`);
  } catch (err: any) {
    // If the subscription is expired or invalid (HTTP 410 or 404)
    if (err.statusCode === 410 || err.statusCode === 404) {
      log('warn', `Push subscription expired/invalid for token: ${pushToken.substring(0, 20)}...`);
      // Optionally throw a specific error type to tell the caller to delete this token from the DB
      throw new Error('SUBSCRIPTION_EXPIRED');
    }
    
    const msg = err instanceof Error ? err.message : String(err);
    log('error', `Failed to send push notification: ${msg}`);
    throw err;
  }
}
