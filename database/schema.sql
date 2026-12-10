-- =============================================================================
-- ROOMIE – COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Copy this ENTIRE file (Ctrl+A, Ctrl+C), clear your Supabase SQL Editor,
-- paste it in, and click "Run".
-- =============================================================================

-- A. Live App Tables (Used directly by the Roomie React + Supabase Frontend)
CREATE TABLE IF NOT EXISTS public.roomie_profiles (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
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

ALTER TABLE public.roomie_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roomie_properties ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public read of roomie_profiles" ON public.roomie_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public insert of roomie_profiles" ON public.roomie_profiles FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public update of roomie_profiles" ON public.roomie_profiles FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete of roomie_profiles" ON public.roomie_profiles;
CREATE POLICY "Allow public delete of roomie_profiles" ON public.roomie_profiles FOR DELETE USING (true);

DROP POLICY IF EXISTS "Allow public read of roomie_properties" ON public.roomie_properties;
CREATE POLICY "Allow public read of roomie_properties" ON public.roomie_properties FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert of roomie_properties" ON public.roomie_properties;
CREATE POLICY "Allow public insert of roomie_properties" ON public.roomie_properties FOR INSERT WITH CHECK (true);

-- =============================================================================
-- B. Core Relational Tables (19 Normalized Tables, Idempotent for Supabase)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(32) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    date_of_birth DATE,
    age INT NOT NULL CHECK (age >= 18),
    gender VARCHAR(32) NOT NULL,
    preferred_roommate_gender VARCHAR(32) NOT NULL DEFAULT 'Any',
    current_city VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    gov_id_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deleted')),
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    show_online_status BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    occupation VARCHAR(120) NOT NULL,
    organization VARCHAR(150),
    preferred_locality VARCHAR(150) NOT NULL,
    monthly_budget_min INT NOT NULL,
    monthly_budget_max INT NOT NULL,
    move_in_date VARCHAR(64) NOT NULL,
    bio TEXT NOT NULL,
    about_me TEXT,
    what_im_looking_for TEXT,
    interests JSONB NOT NULL DEFAULT '[]'::jsonb,
    lifestyle_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    privacy_hide_smoking_drinking BOOLEAN NOT NULL DEFAULT FALSE,
    privacy_hide_last_seen BOOLEAN NOT NULL DEFAULT FALSE,
    has_room BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(150) NOT NULL,
    monthly_rent INT NOT NULL,
    security_deposit INT NOT NULL,
    bedrooms INT NOT NULL,
    bathrooms INT NOT NULL,
    room_type VARCHAR(40) NOT NULL CHECK (room_type IN ('Private Room', 'Shared Room', 'Entire Shared Flat')),
    furnishing VARCHAR(40) NOT NULL CHECK (furnishing IN ('Fully Furnished', 'Semi-Furnished', 'Unfurnished')),
    amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
    available_from DATE,
    gender_preference VARCHAR(40) NOT NULL,
    current_occupants INT NOT NULL DEFAULT 1,
    roommate_requirements TEXT NOT NULL,
    house_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    status VARCHAR(24) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'removed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    reported_property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    reason VARCHAR(120) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (reported_user_id IS NOT NULL OR reported_property_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    verification_type VARCHAR(32) NOT NULL CHECK (verification_type IN ('email', 'phone', 'gov_id')),
    provider VARCHAR(64) NOT NULL,
    status VARCHAR(24) NOT NULL CHECK (status IN ('pending', 'verified', 'rejected')),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
