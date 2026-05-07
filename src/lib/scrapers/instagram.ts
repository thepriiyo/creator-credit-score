import { ScraperResult } from "@/types/scraper";
import { withRetry } from "../utils/retry";

export async function scrapeInstagram(handle: string): Promise<ScraperResult> {
  const workerUrl = process.env.SCRAPER_WORKER_URL;
  const secret = process.env.SCRAPER_SECRET;

  if (!workerUrl || !secret) {
    console.error("Scraper configuration missing");
    return { success: false, error: "TIMEOUT" };
  }

  try {
    return await withRetry(async () => {
      const response = await fetch(`${workerUrl}/scrape`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-scraper-secret": secret,
        },
        body: JSON.stringify({
          handle,
          platform: "instagram",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.error || "TIMEOUT" };
      }

      return await response.json();
    });
  } catch (error) {
    console.error("Failed to connect to scraper worker:", error);
    return { success: false, error: "TIMEOUT" };
  }
}

