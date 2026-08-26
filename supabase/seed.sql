-- UPSA Social Media Monitor — Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor

-- ─── Organizations ────────────────────────────────────────────────────────────
INSERT INTO organizations (name, slug, category) VALUES
  ('Voice of UPSA',          'voice-of-upsa',          'Media'),
  ('UPSA SRC Official',      'upsa-src-official',      'Student Government'),
  ('UPSA Choir',             'upsa-choir',             'Arts'),
  ('UPSA Law School',        'upsa-law-school',        'Academic'),
  ('UPSA Law Student Union', 'upsa-law-student-union', 'Academic'),
  ('EASSA',                  'eassa',                  'Academic'),
  ('UPSA Debate',            'upsa-debate',            'Academic'),
  ('UPSA Parliament House',  'upsa-parliament-house',  'Governance'),
  ('Rotaract Club of UPSA',  'rotaract-club-of-upsa',  'Service'),
  ('Tein UPSA',              'tein-upsa',              'Political'),
  ('UPSA ABAS',              'upsa-abas',              'Academic'),
  ('UPSA DASA',              'upsa-dasa',              'Academic'),
  ('COMSSA UPSA',            'comssa-upsa',            'Academic'),
  ('ITSA UPSA',              'itsa-upsa',              'Academic'),
  ('TESCON UPSA',            'tescon-upsa',            'Political'),
  ('UPSA Global Alumni',     'upsa-global-alumni',     'Alumni')
ON CONFLICT (slug) DO NOTHING;

-- ─── Social Handles ───────────────────────────────────────────────────────────
INSERT INTO social_handles (org_id, platform, handle, url, scrape_method) VALUES
-- Voice of UPSA
((SELECT id FROM organizations WHERE slug='voice-of-upsa'), 'instagram', 'voice.of.upsa',    'https://www.instagram.com/voice.of.upsa/',                          'imginn'),
((SELECT id FROM organizations WHERE slug='voice-of-upsa'), 'tiktok',    'voice_of_upsa',    'https://www.tiktok.com/@voice_of_upsa',                              'tiktok-api'),
((SELECT id FROM organizations WHERE slug='voice-of-upsa'), 'twitter',   'Voice_Of_UPSA',    'https://x.com/Voice_Of_UPSA',                                        'nitter'),
((SELECT id FROM organizations WHERE slug='voice-of-upsa'), 'facebook',  '61552773805734',   'https://www.facebook.com/profile.php?id=61552773805734',             'facebook-rss'),
((SELECT id FROM organizations WHERE slug='voice-of-upsa'), 'website',   NULL,               'https://voiceofupsa.com',                                            'rss'),

-- UPSA SRC Official
((SELECT id FROM organizations WHERE slug='upsa-src-official'), 'instagram', 'upsasrcofficial', 'https://www.instagram.com/upsasrcofficial/', 'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-src-official'), 'tiktok',    'upsasrcofficial', 'https://www.tiktok.com/@upsasrcofficial',    'tiktok-api'),
((SELECT id FROM organizations WHERE slug='upsa-src-official'), 'twitter',   'upsasrcofficial', 'https://x.com/upsasrcofficial',               'nitter'),
((SELECT id FROM organizations WHERE slug='upsa-src-official'), 'facebook',  'upsasrcofficial', 'https://www.facebook.com/upsasrcofficial',    'facebook-rss'),

-- UPSA Choir
((SELECT id FROM organizations WHERE slug='upsa-choir'), 'instagram', 'the_university_choir',    'https://www.instagram.com/the_university_choir/',      'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-choir'), 'tiktok',    'theuniversitychoirupsa',  'https://www.tiktok.com/@theuniversitychoirupsa',       'tiktok-api'),
((SELECT id FROM organizations WHERE slug='upsa-choir'), 'facebook',  'UpsaChoir',               'https://www.facebook.com/UpsaChoir',                   'facebook-rss'),

-- UPSA Law School
((SELECT id FROM organizations WHERE slug='upsa-law-school'), 'instagram', 'upsalawschool',   'https://www.instagram.com/upsalawschool/', 'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-law-school'), 'tiktok',    'upsalawschool',   'https://www.tiktok.com/@upsalawschool',     'tiktok-api'),
((SELECT id FROM organizations WHERE slug='upsa-law-school'), 'twitter',   'UPSALawSchool',   'https://x.com/UPSALawSchool',               'nitter'),
((SELECT id FROM organizations WHERE slug='upsa-law-school'), 'facebook',  'UPSALawSchool',   'https://www.facebook.com/UPSALawSchool',    'facebook-rss'),

-- UPSA Law Student Union
((SELECT id FROM organizations WHERE slug='upsa-law-student-union'), 'instagram', 'upsa_lsu',   'https://www.instagram.com/upsa_lsu/',    'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-law-student-union'), 'tiktok',    'upsalsugh',  'https://www.tiktok.com/@upsalsugh',      'tiktok-api'),
((SELECT id FROM organizations WHERE slug='upsa-law-student-union'), 'facebook',  'upsalsu',    'https://www.facebook.com/upsalsu',       'facebook-rss'),
((SELECT id FROM organizations WHERE slug='upsa-law-student-union'), 'website',   NULL,         'https://upsalsu.com/',                   'rss'),

-- EASSA
((SELECT id FROM organizations WHERE slug='eassa'), 'instagram', 'eassaupsa', 'https://www.instagram.com/eassaupsa/', 'imginn'),
((SELECT id FROM organizations WHERE slug='eassa'), 'twitter',   'eassaupsa', 'https://x.com/eassaupsa',              'nitter'),

-- UPSA Debate
((SELECT id FROM organizations WHERE slug='upsa-debate'), 'instagram', 'upsadebate', 'https://www.instagram.com/upsadebate/', 'imginn'),

-- UPSA Parliament House
((SELECT id FROM organizations WHERE slug='upsa-parliament-house'), 'instagram', 'upsa_ph', 'https://www.instagram.com/upsa_ph/',        'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-parliament-house'), 'facebook',  'UPSAPH',  'https://www.facebook.com/UPSAPH',           'facebook-rss'),

-- Rotaract Club of UPSA
((SELECT id FROM organizations WHERE slug='rotaract-club-of-upsa'), 'instagram', 'rotaractupsa', 'https://www.instagram.com/rotaractupsa/',         'imginn'),
((SELECT id FROM organizations WHERE slug='rotaract-club-of-upsa'), 'tiktok',    'rotaractupsa', 'https://www.tiktok.com/@rotaractupsa',             'tiktok-api'),
((SELECT id FROM organizations WHERE slug='rotaract-club-of-upsa'), 'facebook',  'RotaractUPSA', 'https://www.facebook.com/RotaractUPSA',            'facebook-rss'),
((SELECT id FROM organizations WHERE slug='rotaract-club-of-upsa'), 'website',   NULL,           'https://rotaractupsa.wordpress.com/',              'rss'),

-- Tein UPSA
((SELECT id FROM organizations WHERE slug='tein-upsa'), 'instagram', 'upsa.tein',   'https://www.instagram.com/upsa.tein/',                           'imginn'),
((SELECT id FROM organizations WHERE slug='tein-upsa'), 'tiktok',    'tein.upsa',   'https://www.tiktok.com/@tein.upsa',                              'tiktok-api'),
((SELECT id FROM organizations WHERE slug='tein-upsa'), 'twitter',   'tein_upsa1',  'https://x.com/tein_upsa1',                                       'nitter'),
((SELECT id FROM organizations WHERE slug='tein-upsa'), 'facebook',  '100092198674034', 'https://www.facebook.com/profile.php?id=100092198674034',   'facebook-rss'),

-- UPSA ABAS
((SELECT id FROM organizations WHERE slug='upsa-abas'), 'instagram', 'abas.upsa', 'http://instagram.com/abas.upsa/', 'imginn'),

-- UPSA DASA
((SELECT id FROM organizations WHERE slug='upsa-dasa'), 'instagram', 'dasa_upsa',        'https://www.instagram.com/dasa_upsa/',                              'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-dasa'), 'facebook',  '100064301673563',  'https://www.facebook.com/profile.php?id=100064301673563',           'facebook-rss'),
((SELECT id FROM organizations WHERE slug='upsa-dasa'), 'website',   NULL,               'https://dasaupsa.com/',                                             'rss'),

-- COMSSA UPSA
((SELECT id FROM organizations WHERE slug='comssa-upsa'), 'instagram', 'comssa_upsa', 'https://www.instagram.com/comssa_upsa/',   'imginn'),
((SELECT id FROM organizations WHERE slug='comssa-upsa'), 'tiktok',    'comssa_upsa', 'https://www.tiktok.com/@comssa_upsa',      'tiktok-api'),
((SELECT id FROM organizations WHERE slug='comssa-upsa'), 'facebook',  'ComSSAUPSA',  'https://www.facebook.com/ComSSAUPSA',      'facebook-rss'),

-- ITSA UPSA
((SELECT id FROM organizations WHERE slug='itsa-upsa'), 'instagram', 'itsaupsa',   'https://www.instagram.com/itsaupsa/',  'imginn'),
((SELECT id FROM organizations WHERE slug='itsa-upsa'), 'tiktok',    'itsaupsa_',  'https://www.tiktok.com/@itsaupsa_',    'tiktok-api'),
((SELECT id FROM organizations WHERE slug='itsa-upsa'), 'twitter',   'ItsaUpsa',   'https://x.com/ItsaUpsa',               'nitter'),

-- TESCON UPSA
((SELECT id FROM organizations WHERE slug='tescon-upsa'), 'instagram', 'tesconupsa_',  'https://www.instagram.com/tesconupsa_/',  'imginn'),
((SELECT id FROM organizations WHERE slug='tescon-upsa'), 'twitter',   'TESCONUPSA_',  'https://x.com/TESCONUPSA_',               'nitter'),

-- UPSA Global Alumni
((SELECT id FROM organizations WHERE slug='upsa-global-alumni'), 'instagram', 'upsaglobalalumni', 'https://www.instagram.com/upsaglobalalumni', 'imginn'),
((SELECT id FROM organizations WHERE slug='upsa-global-alumni'), 'website',   NULL,               'https://upsaglobalalumni.com/',               'rss')

ON CONFLICT (org_id, platform) DO NOTHING;
