import express, { Request, Response } from 'express';
import { z } from 'zod';
import { scrapeInstagram } from './scraper/instagram';
import pLimit from 'p-limit';
import dotenv from 'dotenv';
import path from 'path';

// Load env from root
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

// Limit concurrent Playwright sessions to 3 to prevent OOM
const limit = pLimit(3);

const app = express();
const port = process.env.PORT || 3001;
const SCRAPER_SECRET = process.env.SCRAPER_SECRET;

// 1. Env Validation
if (!SCRAPER_SECRET) {
  console.error('[CRITICAL] SCRAPER_SECRET environment variable is missing.');
  process.exit(1);
}

app.use(express.json());

// 2. Structured Logging Middleware
app.use((req: Request, res: Response, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Auth Middleware
app.use((req: Request, res: Response, next: express.NextFunction) => {
  if (req.path === '/health') return next();
  
  const secret = req.headers['x-scraper-secret'];
  if (secret !== SCRAPER_SECRET) {
    console.warn(`[${new Date().toISOString()}] Unauthorized access attempt from ${req.ip}`);
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

const ScrapeRequestSchema = z.object({
  handle: z.string(),
  platform: z.enum(['youtube', 'instagram'])
});

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/scrape', async (req: Request, res: Response) => {
  try {
    const { handle, platform } = ScrapeRequestSchema.parse(req.body);

    console.log(`[INFO] [${new Date().toISOString()}] Initiating scrape for ${handle} on ${platform}`);

    if (platform === 'instagram') {
      const result = await limit(() => scrapeInstagram(handle));
      if (!result.success) {
        console.error(`[ERROR] [${new Date().toISOString()}] Scrape failed for ${handle}: ${result.error}`);
      }
      return res.status(result.success ? 200 : 400).json(result);
    }

    if (platform === 'youtube') {
      return res.status(501).json({ error: 'YouTube scraper not yet implemented in worker' });
    }

    res.status(400).json({ error: 'Unsupported platform' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request body', details: error.errors });
    }
    console.error(`[FATAL] [${new Date().toISOString()}] Unexpected error:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`[INFO] Scraper worker listening at http://localhost:${port}`);
});


