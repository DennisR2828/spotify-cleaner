import { describe, it, expect } from 'vitest';
import { chunkArray, batchOperation, sleep } from '@/lib/batching';

describe('batching utilities', () => {
  describe('chunkArray', () => {
    it('should split array into chunks of specified size', () => {
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const chunks = chunkArray(array, 3);
      
      expect(chunks).toEqual([
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10]
      ]);
    });

    it('should handle empty array', () => {
      const chunks = chunkArray([], 3);
      expect(chunks).toEqual([]);
    });

    it('should handle array smaller than chunk size', () => {
      const array = [1, 2];
      const chunks = chunkArray(array, 5);
      expect(chunks).toEqual([[1, 2]]);
    });
  });

  describe('batchOperation', () => {
    it('should process batches correctly', async () => {
      const items = [1, 2, 3, 4, 5];
      const results: number[] = [];
      const progress: number[] = [];

      await batchOperation(
        items,
        2,
        async (chunk) => {
          return chunk.reduce((sum, item) => sum + item, 0);
        },
        (completed, total) => {
          progress.push(completed);
        }
      );

      expect(progress).toEqual([2, 4, 5]);
    });
  });

  describe('sleep', () => {
    it('should resolve after specified delay', async () => {
      const start = Date.now();
      await sleep(10);
      const end = Date.now();
      
      expect(end - start).toBeGreaterThanOrEqual(10);
    });
  });
});

