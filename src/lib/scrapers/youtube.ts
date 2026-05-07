import { RawProfileData, RawPost, ScraperResult } from "@/types/scraper";
import { withRetry } from "../utils/retry";

const BASE_URL = "https://www.googleapis.com/youtube/v3";

export async function scrapeYouTube(handle: string): Promise<ScraperResult> {
  const API_KEY = process.env.YOUTUBE_API_KEY;
  if (!API_KEY) {
    console.error("YouTube API Key missing");
    return { success: false, error: "TIMEOUT" };
  }

  const cleanHandle = handle.startsWith("@") ? handle : `@${handle}`;

  try {
    // 1. Get Channel ID from handle
    const channelData = await withRetry(async () => {
      const response = await fetch(
        `${BASE_URL}/channels?part=snippet,statistics,contentDetails&forHandle=${encodeURIComponent(cleanHandle)}&key=${API_KEY}`
      );
      if (!response.ok) throw new Error(`YouTube API error: ${response.status}`);
      return await response.json();
    });

    if (!channelData.items || channelData.items.length === 0) {
      return { success: false, error: "INVALID_HANDLE" };
    }

    const channel = channelData.items[0];
    const channelId = channel.id;
    const stats = channel.statistics;
    const snippet = channel.snippet;

    // 2. Get Last 20 Videos
    const uploadsPlaylistId = channel.contentDetails.relatedPlaylists.uploads;
    
    const videosData = await withRetry(async () => {
      const response = await fetch(
        `${BASE_URL}/playlistItems?part=snippet,contentDetails&playlistId=${uploadsPlaylistId}&maxResults=20&key=${API_KEY}`
      );
      if (!response.ok) throw new Error(`YouTube API error: ${response.status}`);
      return await response.json();
    });
    
    const videoIds = (videosData.items || []).map((item: any) => item.contentDetails.videoId);

    // 3. Get detailed metrics for these videos
    let recentPosts: RawPost[] = [];
    if (videoIds.length > 0) {
      const metricsData = await withRetry(async () => {
        const response = await fetch(
          `${BASE_URL}/videos?part=statistics,contentDetails,snippet&id=${videoIds.join(",")}&key=${API_KEY}`
        );
        if (!response.ok) throw new Error(`YouTube API error: ${response.status}`);
        return await response.json();
      });
      
      recentPosts = metricsData.items.map((video: any) => ({
        id: video.id,
        type: "video",
        url: `https://www.youtube.com/watch?v=${video.id}`,
        likes: parseInt(video.statistics.likeCount || "0"),
        comments: parseInt(video.statistics.commentCount || "0"),
        views: parseInt(video.statistics.viewCount || "0"),
        publishedAt: video.snippet.publishedAt,
        durationSeconds: parseISO8601Duration(video.contentDetails.duration),
        caption: video.snippet.title,
      }));
    }

    const data: RawProfileData = {
      handle: cleanHandle,
      platform: "youtube",
      displayName: snippet.title,
      followerCount: parseInt(stats.subscriberCount || "0"),
      postCount: parseInt(stats.videoCount || "0"),
      accountAgeDays: calculateDaysSince(snippet.publishedAt),
      isVerified: false, 
      avatarUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url,
      bio: snippet.description,
      recentPosts,
      scrapedAt: new Date().toISOString(),
    };

    return { success: true, data };

  } catch (error) {
    console.error("YouTube API Error:", error);
    return { success: false, error: "TIMEOUT" };
  }
}

function parseISO8601Duration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");
  const seconds = parseInt(match[3] || "0");
  return hours * 3600 + minutes * 60 + seconds;
}

function calculateDaysSince(dateString: string): number {
  const publishedDate = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - publishedDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

