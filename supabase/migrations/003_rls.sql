-- Phase 0: Row Level Security

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cache_entries ENABLE ROW LEVEL SECURITY;

-- Policies for 'users'
CREATE POLICY "Users can read own record" ON public.users
    FOR SELECT USING (auth.uid() = id);

-- Policies for 'searches'
CREATE POLICY "Users can read own searches" ON public.searches
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own searches" ON public.searches
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for 'scores'
CREATE POLICY "Users can read scores from their searches" ON public.scores
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.searches 
            WHERE public.searches.id = public.scores.search_id 
            AND public.searches.user_id = auth.uid()
        )
    );

-- Profiles and Cache are readable by authenticated users
CREATE POLICY "Authenticated users can read profiles" ON public.profiles
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read cache" ON public.cache_entries
    FOR SELECT TO authenticated USING (true);
