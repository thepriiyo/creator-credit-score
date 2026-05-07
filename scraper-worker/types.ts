export type Platform = 'youtube' | 'instagram';

export interface RawPost {
  id: string;
  type: 'video' | 'reel' | 'image' | 'carousel';
  url: string;
  likes: number;
  comments: number;
  views?: number;
  publishedAt: string;
  durationSeconds?: number;
  caption?: string;
}

export interface RawProfileData {
  handle: string;
  platform: Platform;
  displayName: string;
  followerCount: number;
  followingCount?: number;
  postCount: number;
  accountAgeDays: number;
  isVerified: boolean;
  avatarUrl?: string;
  bio?: string;
  recentPosts: RawPost[];
  scrapedAt: string;
}

export type ScraperError = 'PRIVATE_PROFILE' | 'INVALID_HANDLE' | 'TIMEOUT' | 'PARSE_FAIL' | 'RATE_LIMITED' | 'NOT_FOUND';

export interface ScraperResult {
  success: boolean;
  data?: RawProfileData;
  error?: ScraperError;
}
