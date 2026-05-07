import { chromium } from 'playwright-extra';
import stealth from 'puppeteer-extra-plugin-stealth';
import { RawProfileData, RawPost, ScraperResult, ScraperError } from '../types';
import { withRetry } from '../utils/retry';

chromium.use(stealth());

export async function scrapeInstagram(handle: string): Promise<ScraperResult> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  try {
    const url = `https://www.instagram.com/${handle.replace('@', '')}/`;
    
    // Retry navigation
    await withRetry(async () => {
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      
      if (!response) throw new Error('No response from Instagram');
      
      if (response.status() === 404) {
        throw { code: 'NOT_FOUND' };
      }
      
      if (response.status() === 429) {
        throw { code: 'RATE_LIMITED' };
      }
    });

    // Check for private profile or login wall
    const status = await page.evaluate(() => {
      const text = document.body.innerText;
      if (text.includes('This account is private')) return 'PRIVATE';
      if (text.includes('Log in to see their photos and videos')) return 'LOGIN_WALL';
      if (text.includes('isn\'t available')) return 'NOT_FOUND';
      return 'OK';
    });

    if (status === 'PRIVATE') return { success: false, error: 'PRIVATE_PROFILE' };
    if (status === 'LOGIN_WALL') return { success: false, error: 'RATE_LIMITED' }; // Treated as rate limit/block
    if (status === 'NOT_FOUND') return { success: false, error: 'NOT_FOUND' };

    // Extract Basic Info
    const profileData = await page.evaluate((handle) => {
      const getNumber = (text: string) => {
        if (!text) return 0;
        const clean = text.replace(/,/g, '').replace(/K/g, '000').replace(/M/g, '000000');
        return parseInt(clean) || 0;
      };

      const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const match = metaDescription.match(/([0-9,.KBM]+) Followers, ([0-9,.KBM]+) Following, ([0-9,.KBM]+) Posts/);
      
      const followers = match ? getNumber(match[1]) : 0;
      const following = match ? getNumber(match[2]) : 0;
      const posts = match ? getNumber(match[3]) : 0;

      const displayName = document.querySelector('h2')?.innerText || handle;
      const isVerified = !!document.querySelector('svg[aria-label="Verified"]');
      const avatarUrl = document.querySelector('img[alt*="profile picture"]')?.getAttribute('src') || '';
      const bio = document.querySelector('main header section div:last-child span')?.innerHTML || '';

      return {
        displayName,
        followerCount: followers,
        followingCount: following,
        postCount: posts,
        isVerified,
        avatarUrl,
        bio
      };
    }, handle);

    // Extract Posts (Last 12)
    const recentPosts: RawPost[] = await page.evaluate(() => {
      const postElements = document.querySelectorAll('main article a');
      const posts: RawPost[] = [];
      
      postElements.forEach((el, idx) => {
        if (idx >= 12) return;
        
        const url = (el as HTMLAnchorElement).href;
        const id = url.split('/p/')[1]?.replace(/\//g, '') || `post_${idx}`;
        
        const img = el.querySelector('img');
        const alt = img?.getAttribute('alt') || '';
        const likesMatch = alt.match(/([0-9,.]+) likes/i);
        const commentsMatch = alt.match(/([0-9,.]+) comments/i);

        posts.push({
          id,
          type: alt.includes('video') ? 'video' : 'image',
          url,
          likes: likesMatch ? parseInt(likesMatch[1].replace(/,/g, '')) : 0,
          comments: commentsMatch ? parseInt(commentsMatch[1].replace(/,/g, '')) : 0,
          publishedAt: new Date().toISOString()
        });
      });
      
      return posts;
    });

    const data: RawProfileData = {
      handle,
      platform: 'instagram',
      displayName: profileData.displayName,
      followerCount: profileData.followerCount,
      followingCount: profileData.followingCount,
      postCount: profileData.postCount,
      accountAgeDays: 365,
      isVerified: profileData.isVerified,
      avatarUrl: profileData.avatarUrl,
      bio: profileData.bio,
      recentPosts,
      scrapedAt: new Date().toISOString()
    };

    return { success: true, data };

  } catch (error: any) {
    console.error('Instagram Scrape Error:', error);
    if (error.code === 'NOT_FOUND') return { success: false, error: 'NOT_FOUND' };
    if (error.code === 'RATE_LIMITED') return { success: false, error: 'RATE_LIMITED' };
    return { success: false, error: 'TIMEOUT' };
  } finally {
    await browser.close();
  }
}
