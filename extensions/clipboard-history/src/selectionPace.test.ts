import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTLE_MS, createSelectionPace } from './selectionPace';

describe('createSelectionPace', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads almost at once after a single key press', () => {
    const pace = createSelectionPace(() => Date.now());
    expect(pace.move()).toBeLessThan(20);
    vi.advanceTimersByTime(SETTLE_MS + 1);
    expect(pace.move()).toBeLessThan(20);
  });

  it('waits for the selection to settle while the key is held', () => {
    const pace = createSelectionPace(() => Date.now());
    pace.move();
    vi.advanceTimersByTime(33);
    expect(pace.move()).toBe(SETTLE_MS);
  });

  it('settled() resolves only once movement stops', async () => {
    const pace = createSelectionPace(() => Date.now());
    const done = vi.fn();
    pace.move();
    void pace.settled().then(done);
    for (let i = 0; i < 10; i++) {
      await vi.advanceTimersByTimeAsync(33);
      pace.move();
    }
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(SETTLE_MS * 2);
    expect(done).toHaveBeenCalledOnce();
  });

  it('settled() resolves immediately when nothing has moved', async () => {
    await expect(createSelectionPace(() => Date.now()).settled()).resolves.toBeUndefined();
  });
});
