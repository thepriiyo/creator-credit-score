-- Phase 0: Core Tables

-- Users Table (Extends Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'brand',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles Table (Cached profile data)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    handle TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram')),
    display_name TEXT,
    avatar_url TEXT,
    follower_count BIGINT DEFAULT 0,
    following_count BIGINT DEFAULT 0,
    post_count INT DEFAULT 0,
    account_age_days INT,
    is_verified BOOLEAN DEFAULT FALSE,
    is_verified_mode BOOLEAN DEFAULT FALSE,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    raw_data JSONB,
    UNIQUE(handle, platform)
);

-- Posts Table (Individual content items)
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    platform_post_id TEXT NOT NULL,
    post_type TEXT NOT NULL,
    views BIGINT DEFAULT 0,
    likes BIGINT DEFAULT 0,
    comments BIGINT DEFAULT 0,
    published_at TIMESTAMPTZ NOT NULL,
    duration_seconds INT,
    UNIQUE(profile_id, platform_post_id)
);

-- Searches Table (Search audit log)
CREATE TABLE IF NOT EXISTS public.searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    handle TEXT NOT NULL,
    platform TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'public',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);
