-- =============================================================================
-- ROOMIE – SUPABASE POSTGRESQL SETUP SCRIPT
-- Paste this into your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/lxeicoielsdvbrifepfw/sql/new
-- =============================================================================

-- 1. Roomie User Accounts & Profiles Table (Unique Email & Unique Phone)
CREATE TABLE IF NOT EXISTS public.roomie_profiles (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  full_name TEXT NOT NULL,
  current_city TEXT NOT NULL,
  profile_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_roomie_profiles_city ON public.roomie_profiles(current_city);
CREATE INDEX IF NOT EXISTS idx_roomie_profiles_email ON public.roomie_profiles(email);
CREATE INDEX IF NOT EXISTS idx_roomie_profiles_phone ON public.roomie_profiles(phone);

-- 2. Roomie Flat / Apartment / Room Listings Table
CREATE TABLE IF NOT EXISTS public.roomie_properties (
  id TEXT PRIMARY KEY,
  host_user_id TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,
  monthly_rent INTEGER NOT NULL,
  property_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_roomie_properties_city ON public.roomie_properties(city);

-- 3. Enable Row Level Security (RLS) with Public Read/Write Policies for MVP
ALTER TABLE public.roomie_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roomie_properties ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public read of roomie_profiles"
  ON public.roomie_profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public insert of roomie_profiles"
  ON public.roomie_profiles FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public update of roomie_profiles"
  ON public.roomie_profiles FOR UPDATE
  USING (true);

DROP POLICY IF EXISTS "Allow public read of roomie_properties" ON public.roomie_properties;
CREATE POLICY "Allow public read of roomie_properties"
  ON public.roomie_properties FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert of roomie_properties" ON public.roomie_properties;
CREATE POLICY "Allow public insert of roomie_properties"
  ON public.roomie_properties FOR INSERT
  WITH CHECK (true);
