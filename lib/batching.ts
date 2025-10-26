/**
 * Utility functions for batching operations to respect API limits
 */

export function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function batchOperation<T, R>(
  items: T[],
  chunkSize: number,
  operation: (chunk: T[]) => Promise<R>,
  onProgress?: (completed: number, total: number) => void
): Promise<R[]> {
  const chunks = chunkArray(items, chunkSize);
  const results: R[] = [];

  for (let i = 0; i < chunks.length; i++) {
    try {
      const result = await operation(chunks[i]);
      results.push(result);
      
      if (onProgress) {
        onProgress((i + 1) * chunks[i].length, items.length);
      }
    } catch (error) {
      console.error(`Batch operation failed for chunk ${i}:`, error);
      throw error;
    }
  }

  return results;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function handleRateLimit(
  error: any,
  retryCount: number = 0,
  maxRetries: number = 3
): Promise<boolean> {
  if (retryCount >= maxRetries) {
    return false;
  }

  if (error?.response?.status === 429) {
    const retryAfter = error.response.headers['retry-after'];
    const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, retryCount) * 1000;
    
    console.log(`Rate limited, waiting ${waitTime}ms before retry ${retryCount + 1}`);
    await sleep(waitTime);
    return true;
  }

  return false;
}

