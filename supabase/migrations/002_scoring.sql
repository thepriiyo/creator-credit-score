-- Phase 0: Scoring & Utilities

-- Scores Table
CREATE TABLE IF NOT EXISTS public.scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    search_id UUID REFERENCES public.searches(id) ON DELETE SET NULL,
    total_score INT NOT NULL CHECK (total_score BETWEEN 0 AND 1000),
    engagement_authenticity INT NOT NULL CHECK (engagement_authenticity BETWEEN 0 AND 250),
    audience_quality INT NOT NULL CHECK (audience_quality BETWEEN 0 AND 250),
    growth_health INT NOT NULL CHECK (growth_health BETWEEN 0 AND 250),
    content_consistency INT NOT NULL CHECK (content_consistency BETWEEN 0 AND 250),
    confidence TEXT NOT NULL CHECK (confidence IN ('low', 'medium', 'high')),
    mode TEXT NOT NULL DEFAULT 'public',
    formula_version TEXT NOT NULL DEFAULT 'v1.0',
    risk_flags JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invites Table
CREATE TABLE IF NOT EXISTS public.invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    creator_handle TEXT NOT NULL,
    platform TEXT NOT NULL,
    invite_token TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days'
);

-- Cache Entries Table
CREATE TABLE IF NOT EXISTS public.cache_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cache_key TEXT UNIQUE NOT NULL, -- platform:handle
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    score_id UUID REFERENCES public.scores(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
