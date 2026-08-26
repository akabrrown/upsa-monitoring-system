import type { Post, Organization, SocialHandle } from '@/types';
import { PLATFORM_CONFIG } from '@/lib/constants';
import { log } from '@/lib/logger';

export async function sendTelegramNotification(
  chatId: string,
  post: Post,
  org: Organization,
  handle: SocialHandle
): Promise<void> {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN is not configured');
  }

  const platformName = PLATFORM_CONFIG[handle.platform]?.label ?? handle.platform;
  const platformIcon = PLATFORM_CONFIG[handle.platform]?.icon ?? '📢';

  // Sanitize content for HTML parse mode in Telegram
  const rawContent = post.content ?? '[Media post with no caption]';
  const cleanContent = rawContent
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&/g, '&amp;');
    
  const truncatedContent = cleanContent.length > 500 
    ? `${cleanContent.slice(0, 500)}...` 
    : cleanContent;

  const message = `<b>${org.name}</b> ${platformIcon}
New post on ${platformName}

${truncatedContent}

<a href="${post.url ?? handle.url}">View Post</a>`.trim();

  try {
    const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Telegram API Error: ${response.status} - ${errText}`);
    }
    
    log('info', `Telegram sent to ${chatId} for post ${post.id}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('error', `Failed to send Telegram to ${chatId}: ${msg}`);
    throw err;
  }
}
