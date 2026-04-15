export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Determine if error is retryable
      const isNetworkError = !error.response;
      const isServerError = error.response && error.response.status >= 500;
      
      if (!isNetworkError && !isServerError) {
        throw error;
      }
      
      if (attempt === maxRetries - 1) break;
      
      const delay = baseDelay * Math.pow(2, attempt);
      
      if (__DEV__) {
        console.log(`[Retry] Attempt ${attempt + 1} failed. Retrying in ${delay}ms...`);
      }
      
      await sleep(delay);
    }
  }
  throw lastError;
}
