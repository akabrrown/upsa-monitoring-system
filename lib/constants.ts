import type { Platform, OrgCategory } from '@/types';

// ─── Platform Config ──────────────────────────────────────────────────────────

export const PLATFORM_CONFIG: Record<
  Platform,
  { label: string; color: string; bgColor: string; textColor: string; icon: string }
> = {
  instagram: {
    label: 'Instagram',
    color: '#E1306C',
    bgColor: '#FDF2F8',
    textColor: '#9D174D',
    icon: '📸',
  },
  tiktok: {
    label: 'TikTok',
    color: '#000000',
    bgColor: '#F5F5F5',
    textColor: '#111827',
    icon: '🎵',
  },
  twitter: {
    label: 'Twitter / X',
    color: '#1DA1F2',
    bgColor: '#EFF6FF',
    textColor: '#1E40AF',
    icon: '🐦',
  },
  facebook: {
    label: 'Facebook',
    color: '#1877F2',
    bgColor: '#EFF6FF',
    textColor: '#1E40AF',
    icon: '👥',
  },
  linkedin: {
    label: 'LinkedIn',
    color: '#0A66C2',
    bgColor: '#EFF6FF',
    textColor: '#1E3A8A',
    icon: '💼',
  },
  website: {
    label: 'Website',
    color: '#059669',
    bgColor: '#ECFDF5',
    textColor: '#065F46',
    icon: '🌐',
  },
};

export const CATEGORY_CONFIG: Record<
  OrgCategory,
  { color: string; bgColor: string }
> = {
  Media: { color: '#7C3AED', bgColor: '#F5F3FF' },
  'Student Government': { color: '#0F52BA', bgColor: '#EFF6FF' },
  Arts: { color: '#DB2777', bgColor: '#FDF2F8' },
  Academic: { color: '#0369A1', bgColor: '#F0F9FF' },
  Governance: { color: '#0F52BA', bgColor: '#EFF6FF' },
  Service: { color: '#059669', bgColor: '#ECFDF5' },
  Political: { color: '#B45309', bgColor: '#FFFBEB' },
  Alumni: { color: '#6B7280', bgColor: '#F9FAFB' },
};

// ─── Nitter Instances ─────────────────────────────────────────────────────────

export const NITTER_INSTANCES = [
  'https://nitter.net',
  'https://nitter.it',
  'https://nitter.cz',
  'https://nitter.privacydev.net',
  'https://nitter.poast.org',
] as const;

// ─── RSS Bridge Instances ─────────────────────────────────────────────────────

export const RSS_BRIDGE_INSTANCES = [
  'https://rss-bridge.org/bridge01',
  'https://rss.nixnet.services',
  'https://rss-bridge.sealdice.com',
] as const;

// ─── Imginn Mirrors ───────────────────────────────────────────────────────────

export const IMGINN_MIRRORS = [
  'https://imginn.com',
  'https://dumpor.io',
  'https://instanavigation.com',
] as const;

// ─── App Config ───────────────────────────────────────────────────────────────

export const APP_NAME = 'UPSA Social Monitor';
export const APP_DESCRIPTION =
  'Real-time social media tracking for UPSA organizations across Instagram, TikTok, Twitter, Facebook, and more.';
export const APP_URL = process.env.APP_URL ?? 'http://localhost:3000';

export const CRON_SECRET = process.env.CRON_SECRET ?? '';
export const INGEST_API_KEY = process.env.INGEST_API_KEY ?? '';

// ─── Pagination ───────────────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// ─── Notification Limits ──────────────────────────────────────────────────────

export const NOTIFY_BATCH_SIZE = 100;
export const SCRAPE_TIMEOUT_MS = 15_000;
export const MAX_FAILURE_COUNT = 5;

// ─── Post Retention ───────────────────────────────────────────────────────────

export const POST_RETENTION_DAYS = 90;
export const MAX_POSTS_PER_SCRAPE = 10;

// ─── Organizations seed data ──────────────────────────────────────────────────

export const ORGANIZATIONS_SEED = [
  { name: 'Voice of UPSA', slug: 'voice-of-upsa', category: 'Media' as OrgCategory },
  { name: 'UPSA SRC Official', slug: 'upsa-src-official', category: 'Student Government' as OrgCategory },
  { name: 'UPSA Choir', slug: 'upsa-choir', category: 'Arts' as OrgCategory },
  { name: 'UPSA Law School', slug: 'upsa-law-school', category: 'Academic' as OrgCategory },
  { name: 'UPSA Law Student Union', slug: 'upsa-law-student-union', category: 'Academic' as OrgCategory },
  { name: 'EASSA', slug: 'eassa', category: 'Academic' as OrgCategory },
  { name: 'UPSA Debate', slug: 'upsa-debate', category: 'Academic' as OrgCategory },
  { name: 'UPSA Parliament House', slug: 'upsa-parliament-house', category: 'Governance' as OrgCategory },
  { name: 'Rotaract Club of UPSA', slug: 'rotaract-club-of-upsa', category: 'Service' as OrgCategory },
  { name: 'Tein UPSA', slug: 'tein-upsa', category: 'Political' as OrgCategory },
  { name: 'UPSA ABAS', slug: 'upsa-abas', category: 'Academic' as OrgCategory },
  { name: 'UPSA DASA', slug: 'upsa-dasa', category: 'Academic' as OrgCategory },
  { name: 'COMSSA UPSA', slug: 'comssa-upsa', category: 'Academic' as OrgCategory },
  { name: 'ITSA UPSA', slug: 'itsa-upsa', category: 'Academic' as OrgCategory },
  { name: 'TESCON UPSA', slug: 'tescon-upsa', category: 'Political' as OrgCategory },
  { name: 'UPSA Global Alumni', slug: 'upsa-global-alumni', category: 'Alumni' as OrgCategory },
] as const;
