import { RawProfileData, RawPost } from "@/types/scraper";
import { ScoreResult, ConfidenceLevel } from "@/types/score";

export function calculateScore(data: RawProfileData): ScoreResult {
  const ea = calculateEngagementAuthenticity(data);
  const aq = calculateAudienceQuality(data);
  const gh = calculateGrowthHealth(data);
  const cc = calculateContentConsistency(data);

  // Weighted Sum (Normalised to 0-1000)
  // EA (35%), AQ (30%), GH (20%), CC (15%)
  const totalScore = Math.round(
    (ea * 0.35 + aq * 0.30 + gh * 0.20 + cc * 0.15) * 4
  );

  return {
    totalScore: Math.min(1000, Math.max(0, totalScore)),
    dimensions: {
      engagementAuthenticity: Math.round(ea),
      audienceQuality: Math.round(aq),
      growthHealth: Math.round(gh),
      contentConsistency: Math.round(cc),
    },
    confidence: determineConfidence(data),
    formulaVersion: "v1.0",
    createdAt: new Date().toISOString(),
  };
}

function calculateEngagementAuthenticity(data: RawProfileData): number {
  if (data.recentPosts.length === 0) return 0;

  // Engagement Rate = (Likes + Comments) / Followers
  const avgEngagement = data.recentPosts.reduce((acc, post) => {
    return acc + (post.likes + post.comments) / (data.followerCount || 1);
  }, 0) / data.recentPosts.length;

  // Normalization: Benchmarking against average tiers
  // This is a simplified version of the logic in TAD §12.2
  let score = avgEngagement * 1000; // Scale up
  
  // Penalty for extreme outliers (potential bot signals)
  const commentToLikeRatio = data.recentPosts.reduce((acc, post) => {
    return acc + (post.comments / (post.likes || 1));
  }, 0) / data.recentPosts.length;

  if (commentToLikeRatio > 0.5 || commentToLikeRatio < 0.01) {
    score *= 0.8; // 20% penalty for suspicious ratios
  }

  return Math.min(250, score);
}

function calculateAudienceQuality(data: RawProfileData): number {
  // Heuristic based on follower count vs engagement and verification
  let score = 150; // Base

  if (data.isVerified) score += 50;
  
  // Follower to Following ratio (Instagram specific)
  if (data.platform === 'instagram' && data.followingCount) {
    const ratio = data.followerCount / data.followingCount;
    if (ratio > 10) score += 30;
    if (ratio < 1) score -= 50;
  }

  return Math.min(250, Math.max(0, score));
}

function calculateGrowthHealth(data: RawProfileData): number {
  // Estimated from account age and total posts
  const postsPerDay = data.postCount / (data.accountAgeDays || 1);
  let score = 100; // Base

  if (postsPerDay > 0.1) score += 50; // Consistent activity
  if (postsPerDay > 0.5) score += 80; // High growth activity

  return Math.min(250, score);
}

function calculateContentConsistency(data: RawProfileData): number {
  if (data.recentPosts.length < 2) return 50;

  // Calculate variance in posting intervals
  const dates = data.recentPosts.map(p => new Date(p.publishedAt).getTime()).sort();
  const intervals = [];
  for (let i = 1; i < dates.length; i++) {
    intervals.push(dates[i] - dates[i-1]);
  }

  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((a, b) => a + Math.pow(b - avgInterval, 2), 0) / intervals.length;
  
  const consistencyScore = 250 - (Math.sqrt(variance) / (1000 * 60 * 60 * 24)) * 10;

  return Math.min(250, Math.max(0, consistencyScore));
}

function determineConfidence(data: RawProfileData): ConfidenceLevel {
  if (data.recentPosts.length >= 10) return 'high';
  if (data.recentPosts.length >= 5) return 'medium';
  return 'low';
}
