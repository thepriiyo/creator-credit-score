export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { maxRetries?: number; delay?: number; factor?: number } = {}
): Promise<T> {
  const { maxRetries = 3, delay = 1000, factor = 2 } = options;
  let lastError: any;
  let currentDelay = delay;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      console.warn(`[Retry] Attempt ${i + 1} failed. Retrying in ${currentDelay}ms...`);
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, currentDelay));
        currentDelay *= factor;
      }
    }
  }

  throw lastError;
}
