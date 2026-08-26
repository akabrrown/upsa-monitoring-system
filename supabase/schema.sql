-- UPSA Social Media Monitor — Database Schema
-- Run this in Supabase SQL Editor

-- ─── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── organizations ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS organizations (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(50)  UNIQUE NOT NULL,
  logo_url    TEXT,
  category    VARCHAR(50),
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── social_handles ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS social_handles (
  id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id                  UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  platform                VARCHAR(20) NOT NULL CHECK (platform IN ('instagram','tiktok','twitter','facebook','linkedin','website')),
  handle                  VARCHAR(100),
  url                     TEXT        NOT NULL,
  scrape_method           VARCHAR(20) NOT NULL CHECK (scrape_method IN ('rss','nitter','imginn','tiktok-api','facebook-rss','direct','skip')),
  check_interval_minutes  INT         NOT NULL DEFAULT 60,
  last_checked_at         TIMESTAMPTZ,
  last_post_at            TIMESTAMPTZ,
  is_active               BOOLEAN     NOT NULL DEFAULT true,
  failure_count           INT         NOT NULL DEFAULT 0,
  UNIQUE (org_id, platform)
);

CREATE INDEX IF NOT EXISTS idx_handles_org ON social_handles(org_id);
CREATE INDEX IF NOT EXISTS idx_handles_active ON social_handles(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_handles_platform ON social_handles(platform);

-- ─── posts ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  handle_id         UUID        NOT NULL REFERENCES social_handles(id) ON DELETE CASCADE,
  platform_post_id  VARCHAR(200) NOT NULL,
  url               TEXT,
  content           TEXT,
  media_urls        TEXT[],
  post_type         VARCHAR(20),
  published_at      TIMESTAMPTZ,
  scraped_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_notified       BOOLEAN     NOT NULL DEFAULT false,
  UNIQUE (handle_id, platform_post_id)
);

CREATE INDEX IF NOT EXISTS idx_posts_handle_scraped ON posts(handle_id, scraped_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_notified ON posts(is_notified) WHERE is_notified = false;
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(published_at DESC);

-- ─── users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  email       VARCHAR(255)  UNIQUE,
  phone       VARCHAR(20),
  push_token  TEXT,
  preferences JSONB         NOT NULL DEFAULT '{
    "email_enabled": true,
    "push_enabled": true,
    "telegram_enabled": false,
    "discord_enabled": false,
    "digest_mode": "instant",
    "platforms": ["instagram","twitter","tiktok","facebook"],
    "quiet_hours": {"enabled": true, "start": "23:00", "end": "07:00"}
  }'::jsonb,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ─── subscriptions ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id      UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  platform    VARCHAR(20),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_unique 
ON subscriptions (user_id, org_id, COALESCE(platform, ''));

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_org ON subscriptions(org_id);

-- ─── notifications ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id   UUID        NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  channel   VARCHAR(20) NOT NULL CHECK (channel IN ('email','push','telegram','discord')),
  status    VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed')),
  sent_at   TIMESTAMPTZ,
  error     TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_pending ON notifications(status) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_post ON notifications(post_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_handles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Public read for orgs, handles, posts
CREATE POLICY "public_read_organizations" ON organizations FOR SELECT USING (true);
CREATE POLICY "public_read_handles" ON social_handles FOR SELECT USING (true);
CREATE POLICY "public_read_posts" ON posts FOR SELECT USING (true);

-- Users can read/update their own data
CREATE POLICY "users_self_read" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_self_update" ON users FOR UPDATE USING (auth.uid() = id);

-- Subscriptions: user owns their subscriptions
CREATE POLICY "subscriptions_self_read" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "subscriptions_self_insert" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "subscriptions_self_delete" ON subscriptions FOR DELETE USING (auth.uid() = user_id);

-- Notifications: user can read their own
CREATE POLICY "notifications_self_read" ON notifications FOR SELECT USING (auth.uid() = user_id);
