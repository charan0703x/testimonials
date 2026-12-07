-- BizGrowth Labs - Reel Portfolio & Testimonials Schema
-- Safe to run inside your EXISTING Supabase project (uses separate showcase_* tables)
-- Paste into Supabase -> SQL Editor -> New query -> Run

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS showcase_reels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shortcode TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  client_name TEXT NOT NULL,
  niche TEXT NOT NULL DEFAULT 'Local Business',
  views BIGINT NOT NULL DEFAULT 0,
  result_badge TEXT DEFAULT '',
  services TEXT DEFAULT 'Scripting · Shoot · Editing',
  thumbnail_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS showcase_testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  role TEXT NOT NULL,
  niche TEXT NOT NULL DEFAULT 'Local Business',
  rating INT NOT NULL DEFAULT 5,
  result_pill TEXT DEFAULT '',
  quote TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS showcase_settings (
  id INT PRIMARY KEY DEFAULT 1,
  cta_label TEXT NOT NULL DEFAULT 'Book a Free Strategy Call',
  cta_url TEXT NOT NULL DEFAULT 'https://wa.me/919999999999'
);

INSERT INTO showcase_settings (id, cta_label, cta_url)
VALUES (1, 'Book a Free Strategy Call', 'https://wa.me/919999999999?text=Hi%20BizGrowth%20Labs%2C%20I%20saw%20your%20Reel%20portfolio!')
ON CONFLICT (id) DO NOTHING;
