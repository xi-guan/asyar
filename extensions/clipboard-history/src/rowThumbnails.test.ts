import { describe, it, expect, vi } from 'vitest';
import { coverCrop, createThumbnailQueue } from './rowThumbnails';

describe('coverCrop', () => {
  it('takes a centered square from a wide image', () => {
    expect(coverCrop(200, 100)).toEqual({ x: 50, y: 0, side: 100 });
  });

  it('takes a centered square from a tall image', () => {
    expect(coverCrop(100, 300)).toEqual({ x: 0, y: 100, side: 100 });
  });
});

describe('createThumbnailQueue', () => {
  it('loads one image at a time, in request order', async () => {
    let running = 0;
    let peak = 0;
    const order: string[] = [];
    const queue = createThumbnailQueue(async (id) => {
      peak = Math.max(peak, ++running);
      order.push(id);
      await Promise.resolve();
      running--;
      return `thumb-${id}`;
    });

    const results = await Promise.all([queue.get('a'), queue.get('b'), queue.get('c')]);

    expect(results).toEqual(['thumb-a', 'thumb-b', 'thumb-c']);
    expect(order).toEqual(['a', 'b', 'c']);
    expect(peak).toBe(1);
  });

  it('loads each image only once', async () => {
    const load = vi.fn(async (id: string) => `thumb-${id}`);
    const queue = createThumbnailQueue(load);

    await Promise.all([queue.get('a'), queue.get('a')]);
    await queue.get('a');

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('resolves null for a failed image and keeps going', async () => {
    const queue = createThumbnailQueue(async (id) => {
      if (id === 'bad') throw new Error('boom');
      return `thumb-${id}`;
    });

    expect(await Promise.all([queue.get('bad'), queue.get('good')])).toEqual([null, 'thumb-good']);
  });

  it('forgets the oldest thumbnail once the cache is full', async () => {
    const load = vi.fn(async (id: string) => `thumb-${id}`);
    const queue = createThumbnailQueue(load, 2);

    for (const id of ['a', 'b', 'c', 'a']) await queue.get(id);

    expect(load.mock.calls.map(([id]) => id)).toEqual(['a', 'b', 'c', 'a']);
  });
});
