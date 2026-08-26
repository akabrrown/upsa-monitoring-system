import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function timeAgo(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Never';
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return 'Unknown';
  }
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy · h:mm a');
  } catch {
    return '—';
  }
}

export function isQuietHours(quietHours: {
  enabled: boolean;
  start: string;
  end: string;
}): boolean {
  if (!quietHours.enabled) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [startH = 23, startM = 0] = quietHours.start.split(':').map(Number);
  const [endH = 7, endM = 0] = quietHours.end.split(':').map(Number);

  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes < endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  }
  // Crosses midnight
  return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
}

export function truncate(text: string | null | undefined, maxLen: number): string {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen).trimEnd()}…`;
}

export function slugToName(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function platformIcon(platform: string): string {
  const icons: Record<string, string> = {
    instagram: '📸',
    tiktok: '🎵',
    twitter: '𝕏',
    facebook: '👥',
    linkedin: '💼',
    website: '🌐',
  };
  return icons[platform] ?? '📢';
}

export function buildIngestAuth(key: string): string {
  return `Bearer ${key}`;
}

export function safeJson<T>(json: unknown, fallback: T): T {
  try {
    if (typeof json === 'object' && json !== null) return json as T;
    if (typeof json === 'string') return JSON.parse(json) as T;
    return fallback;
  } catch {
    return fallback;
  }
}
