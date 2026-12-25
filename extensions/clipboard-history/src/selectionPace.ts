export const SETTLE_MS = 120;
const TAP_MS = 16;

export function createSelectionPace(now: () => number = () => performance.now()) {
  let lastMove = Number.NEGATIVE_INFINITY;
  let settledAt = Number.NEGATIVE_INFINITY;

  return {
    move(): number {
      const at = now();
      const delay = at - lastMove < SETTLE_MS ? SETTLE_MS : TAP_MS;
      lastMove = at;
      settledAt = at + SETTLE_MS;
      return delay;
    },
    async settled(): Promise<void> {
      for (let wait = settledAt - now(); wait > 0; wait = settledAt - now()) {
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
    },
  };
}
