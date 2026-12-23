import { HOLD } from "../shared/scrub.ts";

/**
 * Which part of the pinned scene has just landed. The parts land at even steps; the last one
 * needs a little less than its full step, so its caption has time to be read before the pin lets go.
 */
export function partAt(progress: number, count: number): number {
  const played = ((progress - HOLD) / (1 - 2 * HOLD)) * 1.04;
  return Math.min(count - 1, Math.max(0, Math.floor(played * count)));
}
