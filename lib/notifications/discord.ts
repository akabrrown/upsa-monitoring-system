import type { Post, Organization, SocialHandle } from '@/types';
import { PLATFORM_CONFIG } from '@/lib/constants';
import { log } from '@/lib/logger';

export async function sendDiscordNotification(
  webhookUrl: string,
  post: Post,
  org: Organization,
  handle: SocialHandle
): Promise<void> {
  const platformName = PLATFORM_CONFIG[handle.platform]?.label ?? handle.platform;
  const platformColorHex = PLATFORM_CONFIG[handle.platform]?.color ?? '#0F52BA';
  const colorDecimal = parseInt(platformColorHex.replace('#', ''), 16);

  const rawContent = post.content ?? '[Media post with no caption]';
  const truncatedContent = rawContent.length > 2000 
    ? `${rawContent.slice(0, 2000)}...` 
    : rawContent;

  const payload = {
    username: 'UPSA Social Monitor',
    avatar_url: 'https://voiceofupsa.com/wp-content/uploads/2023/10/cropped-voice-of-upsa-logo.png',
    embeds: [
      {
        title: `${org.name} - New ${platformName} post`,
        description: truncatedContent,
        url: post.url ?? handle.url,
        color: colorDecimal,
        timestamp: post.published_at ?? new Date().toISOString(),
        author: {
          name: org.name,
          icon_url: org.logo_url ?? undefined,
        },
        footer: {
          text: `Via ${platformName} • UPSA Monitor`,
        },
        image: post.media_urls?.[0] ? { url: post.media_urls[0] } : undefined,
      },
    ],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Discord Webhook Error: ${response.status} - ${errText}`);
    }
    
    log('info', `Discord webhook sent for post ${post.id}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('error', `Failed to send Discord webhook: ${msg}`);
    throw err;
  }
}
