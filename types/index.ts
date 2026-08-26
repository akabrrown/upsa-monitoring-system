// Core domain types for UPSA Social Media Monitor

export type Platform =
  | 'instagram'
  | 'tiktok'
  | 'twitter'
  | 'facebook'
  | 'linkedin'
  | 'website';

export type ScrapeMethod =
  | 'rss'
  | 'nitter'
  | 'imginn'
  | 'tiktok-api'
  | 'facebook-rss'
  | 'direct'
  | 'skip';

export type NotificationChannel = 'email' | 'push' | 'telegram' | 'discord';

export type NotificationStatus = 'pending' | 'sent' | 'failed';

export type DigestMode = 'instant' | 'hourly' | 'daily';

export type OrgCategory =
  | 'Media'
  | 'Student Government'
  | 'Arts'
  | 'Academic'
  | 'Governance'
  | 'Service'
  | 'Political'
  | 'Alumni';

// ─── Database Row Types ────────────────────────────────────────────────────────

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  category: OrgCategory | null;
  is_active: boolean;
  created_at: string;
}

export interface SocialHandle {
  id: string;
  org_id: string;
  platform: Platform;
  handle: string | null;
  url: string;
  scrape_method: ScrapeMethod;
  check_interval_minutes: number;
  last_checked_at: string | null;
  last_post_at: string | null;
  is_active: boolean;
  failure_count: number;
}

export interface Post {
  id: string;
  handle_id: string;
  platform_post_id: string;
  url: string | null;
  content: string | null;
  media_urls: string[] | null;
  post_type: string | null;
  published_at: string | null;
  scraped_at: string;
  is_notified: boolean;
}

export interface User {
  id: string;
  email: string | null;
  phone: string | null;
  push_token: string | null;
  preferences: UserPreferences;
  created_at: string;
}

export interface Subscription {
  user_id: string;
  org_id: string;
  platform: Platform | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  post_id: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  sent_at: string | null;
  error: string | null;
}

// ─── Extended / View Types ─────────────────────────────────────────────────────

export interface OrganizationWithStats extends Organization {
  social_handles: SocialHandleWithStats[];
  total_posts: number;
  latest_post_at: string | null;
}

export interface SocialHandleWithStats extends SocialHandle {
  post_count: number;
  organization?: Organization;
}

export interface PostWithHandle extends Post {
  social_handles: SocialHandleWithStats & {
    organizations: Organization;
  };
}

// ─── User Preferences ─────────────────────────────────────────────────────────

export interface QuietHours {
  enabled: boolean;
  start: string; // "HH:MM"
  end: string;   // "HH:MM"
}

export interface UserPreferences {
  email_enabled: boolean;
  push_enabled: boolean;
  telegram_enabled: boolean;
  discord_enabled: boolean;
  telegram_chat_id?: string;
  discord_webhook_url?: string;
  digest_mode: DigestMode;
  platforms: Platform[];
  quiet_hours: QuietHours;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  email_enabled: true,
  push_enabled: true,
  telegram_enabled: false,
  discord_enabled: false,
  digest_mode: 'instant',
  platforms: ['instagram', 'twitter', 'tiktok', 'facebook'],
  quiet_hours: {
    enabled: true,
    start: '23:00',
    end: '07:00',
  },
};

// ─── Scraper Types ─────────────────────────────────────────────────────────────

export interface ScrapedPost {
  id: string;
  url: string;
  content: string;
  publishedAt: Date;
  mediaUrls: string[];
  postType?: string;
}

export interface DiffResult {
  newPosts: ScrapedPost[];
  existingPosts: ScrapedPost[];
}

export interface ScrapeResult {
  handleId: string;
  handle: string;
  platform: Platform;
  newPostsCount: number;
  error?: string;
}

// ─── API Response Types ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  has_more: boolean;
  offset: number;
  limit: number;
}

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'down';
  checks: {
    database: { status: 'ok' | 'error'; latency_ms?: number; error?: string };
    notifications: { status: 'ok' | 'error'; pending_count?: number; error?: string };
  };
  timestamp: string;
}

export interface IngestRequest {
  platform: Platform;
  handle: string;
  posts: Array<{
    id: string;
    url: string;
    content: string;
    published_at: string;
    media_urls?: string[];
  }>;
}

export interface IngestResponse {
  received: number;
  new_posts: number;
  existing: number;
}
