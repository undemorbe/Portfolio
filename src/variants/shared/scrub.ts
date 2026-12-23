/** Pure maths of a scroll-driven image sequence: no DOM here, so it is easy to test. */

/** Share of the scroll that rests on the first and on the last frame. */
export const HOLD = 0.03;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * How far a pinned section has travelled past the viewport, 0..1.
 * `lead` starts the count earlier, while the section is still that many pixels below the top.
 */
export function pinProgress(rect: { top: number; height: number }, viewport: number, lead = 0): number {
  const travel = rect.height - viewport;
  if (travel <= 0) return 1;
  return clamp01((lead - rect.top) / (travel + lead));
}

/** Frame for this progress. `hold` is the share of the scroll that rests on the first and on the last frame. */
export function frameAt(progress: number, count: number, hold = 0): number {
  return Math.round(clamp01((progress - hold) / (1 - 2 * hold)) * (count - 1));
}

/** Ends first, then the middles of the gaps: a rough sequence is there early and gets finer. */
export function loadOrder(count: number): number[] {
  if (count <= 0) return [];
  const order = new Set([0, count - 1]);
  for (let step = 2 ** Math.ceil(Math.log2(count)); step >= 1; step /= 2)
    for (let i = 0; i < count; i += step) order.add(i);
  return [...order];
}

/** The closest frame that has already arrived, or null when none has. */
export function nearestLoaded(loaded: Iterable<number>, target: number): number | null {
  let best: number | null = null;
  for (const i of loaded) if (best === null || Math.abs(i - target) < Math.abs(best - target)) best = i;
  return best;
}
