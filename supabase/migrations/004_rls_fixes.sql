-- Fix RLS Policies for Production
-- The API now uses the service_role for all write operations,
-- so authenticated users only need SELECT access to shared data.

-- 1. Profiles: Read-only for authenticated users
DROP POLICY IF EXISTS "Authenticated users can read profiles" ON public.profiles;
CREATE POLICY "Authenticated users can read profiles" ON public.profiles
    FOR SELECT TO authenticated USING (true);

-- 2. Posts: Read-only for authenticated users
DROP POLICY IF EXISTS "Authenticated users can read posts" ON public.posts;
CREATE POLICY "Authenticated users can read posts" ON public.posts
    FOR SELECT TO authenticated USING (true);

-- 3. Scores: Read-only for authenticated users (based on search ownership)
DROP POLICY IF EXISTS "Users can read scores from their searches" ON public.scores;
CREATE POLICY "Users can read scores from their searches" ON public.scores
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.searches 
            WHERE public.searches.id = public.scores.search_id 
            AND public.searches.user_id = auth.uid()
        )
    );

-- 4. Cache Entries: Read-only for authenticated users
DROP POLICY IF EXISTS "Authenticated users can read cache" ON public.cache_entries;
CREATE POLICY "Authenticated users can read cache" ON public.cache_entries
    FOR SELECT TO authenticated USING (true);

-- 5. Invites: Users can manage their own invites
DROP POLICY IF EXISTS "Users can manage own invites" ON public.invites;
CREATE POLICY "Users can manage own invites" ON public.invites
    FOR ALL TO authenticated USING (auth.uid() = brand_user_id);
