import { Resend } from 'resend';
import type { Post, Organization, SocialHandle } from '@/types';
import { APP_URL, PLATFORM_CONFIG } from '@/lib/constants';
import { log } from '@/lib/logger';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmailNotification(
  to: string,
  post: Post,
  org: Organization,
  handle: SocialHandle
): Promise<void> {
  const platformName = PLATFORM_CONFIG[handle.platform]?.label ?? handle.platform;
  const platformColor = PLATFORM_CONFIG[handle.platform]?.color ?? '#0070f3';

  const previewText = post.content ? `${post.content.slice(0, 100)}...` : `New update from ${org.name}`;

  try {
    await resend.emails.send({
      from: 'UPSA Monitor <notifications@yourdomain.com>',
      to,
      subject: `[UPSA Monitor] New post from ${org.name} on ${platformName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a2e; background-color: #f8f9fa; padding: 20px;">
          <div style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <div style="display: flex; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 15px;">
              ${org.logo_url ? `<img src="${org.logo_url}" style="width: 40px; height: 40px; border-radius: 50%; margin-right: 15px;" alt="${org.name}" />` : ''}
              <div>
                <h2 style="margin: 0; font-size: 18px;">${org.name}</h2>
                <p style="margin: 5px 0 0; color: #64748b; font-size: 14px;">New post on <span style="color: ${platformColor}; font-weight: bold;">${platformName}</span></p>
              </div>
            </div>
            
            <div style="padding: 10px 0;">
              ${post.content ? `<p style="font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${post.content}</p>` : `<p style="font-style: italic; color: #64748b;">[Media post with no caption]</p>`}
              
              ${post.media_urls?.[0] ? `
                <div style="margin: 20px 0; text-align: center;">
                  <img src="${post.media_urls[0]}" style="max-width: 100%; border-radius: 8px; max-height: 400px; object-fit: contain;" alt="Post media" />
                </div>
              ` : ''}
              
              <div style="margin-top: 25px; text-align: center;">
                <a href="${post.url ?? handle.url}" style="display: inline-block; padding: 12px 24px; background: #0F52BA; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
                  View Original Post
                </a>
              </div>
            </div>
            
            <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 20px; text-align: center; color: #64748b; font-size: 12px;">
              <p>You received this because you subscribed to updates from ${org.name}.</p>
              <p>
                <a href="${APP_URL}/settings" style="color: #0F52BA;">Manage Preferences</a> | 
                <a href="${APP_URL}/dashboard/${org.slug}" style="color: #0F52BA;">Unsubscribe</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    });
    
    log('info', `Email sent to ${to} for post ${post.id}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('error', `Failed to send email to ${to}: ${msg}`);
    throw err;
  }
}
