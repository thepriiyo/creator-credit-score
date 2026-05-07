import { createClient, createAdminClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { scrapeYouTube } from "@/lib/scrapers/youtube";
import { scrapeInstagram } from "@/lib/scrapers/instagram";
import { calculateScore } from "@/lib/scoring/engine";

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

// Simple in-memory rate limiter (per Vercel instance)
const rateLimitCache = new Map<string, number>();
const RATE_LIMIT_WINDOW_MS = 10000; // 10 seconds

export async function POST(request: Request) {
  const supabase = await createClient();
  const admin = await createAdminClient();
  
  // 1. Auth Check (User client)
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate Limiting Enforcement
  const lastRequest = rateLimitCache.get(user.id);
  const now = Date.now();
  if (lastRequest && now - lastRequest < RATE_LIMIT_WINDOW_MS) {
    console.warn(`[API] Rate limit exceeded for user: ${user.id}`);
    return NextResponse.json({ error: "Too many requests. Please wait a few seconds." }, { status: 429 });
  }
  rateLimitCache.set(user.id, now);

  // Cleanup old cache entries periodically to prevent memory leaks
  if (rateLimitCache.size > 1000) {
    const cutoff = now - RATE_LIMIT_WINDOW_MS;
    for (const [key, time] of rateLimitCache.entries()) {
      if (time < cutoff) rateLimitCache.delete(key);
    }
  }

  try {
    const { handle, platform } = await request.json();

    if (!handle || !platform) {
      return NextResponse.json({ error: "Handle and platform required" }, { status: 400 });
    }

    // Normalize handle (strip @) for consistent cache key
    const cleanHandle = handle.trim().replace(/^@/, '');

    // 2. Cache Check (24h) - User client is fine for read
    const { data: cachedEntry } = await supabase
      .from("cache_entries")
      .select("*, profile:profiles(*), score:scores(*)")
      .eq("cache_key", `${platform}:${cleanHandle}`)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (cachedEntry) {
      console.log(`[API] Cache hit for ${handle}`);
      return NextResponse.json({ source: "cache", report: cachedEntry.score });
    }

    // 3. Scrape
    console.log(`[API] Cache miss for ${handle}. Scraping...`);
    let scraperResult;
    if (platform === "youtube") {
      scraperResult = await scrapeYouTube(handle);
    } else if (platform === "instagram") {
      scraperResult = await scrapeInstagram(handle);
    } else {
      return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
    }

    if (!scraperResult.success || !scraperResult.data) {
      return NextResponse.json({ error: scraperResult.error || "Scrape failed" }, { status: 400 });
    }

    // 4. Score
    const scoreResult = calculateScore(scraperResult.data);

    // 5. Persist to DB (ADMIN CLIENT)
    // a. Create/Update Profile
    const { data: profile, error: pError } = await admin
      .from("profiles")
      .upsert({
        handle: scraperResult.data.handle,
        platform: scraperResult.data.platform,
        display_name: scraperResult.data.displayName,
        avatar_url: scraperResult.data.avatarUrl,
        follower_count: scraperResult.data.followerCount,
        following_count: scraperResult.data.followingCount,
        post_count: scraperResult.data.postCount,
        account_age_days: scraperResult.data.accountAgeDays,
        is_verified: scraperResult.data.isVerified,
        raw_data: scraperResult.data as any,
        scraped_at: new Date().toISOString()
      }, { onConflict: 'handle,platform' })
      .select()
      .single();

    if (pError || !profile) throw pError;

    // b. Create Search Record
    const { data: search } = await admin
      .from("searches")
      .insert({
        user_id: user.id,
        handle: handle,
        platform: platform,
        status: "complete",
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    // c. Create Score Record
    const { data: score, error: sError } = await admin
      .from("scores")
      .insert({
        profile_id: profile.id,
        search_id: search?.id,
        total_score: scoreResult.totalScore,
        engagement_authenticity: scoreResult.dimensions.engagementAuthenticity,
        audience_quality: scoreResult.dimensions.audienceQuality,
        growth_health: scoreResult.dimensions.growthHealth,
        content_consistency: scoreResult.dimensions.contentConsistency,
        confidence: scoreResult.confidence,
        formula_version: scoreResult.formulaVersion,
        created_at: scoreResult.createdAt
      })
      .select()
      .single();

    if (sError || !score) throw sError;

    // d. Update Cache
    await admin.from("cache_entries").upsert({
      cache_key: `${platform}:${handle}`,
      profile_id: profile.id,
      score_id: score.id,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    });

    return NextResponse.json({ source: "fresh", report: score });

  } catch (error: any) {
    console.error("[API] Analyze Error:", error);
    
    if (error?.message?.includes("ANOMALY_DETECTED")) {
      return NextResponse.json({ 
        error: "Unable to generate a reliable score due to data anomalies. Please try again later." 
      }, { status: 400 });
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
