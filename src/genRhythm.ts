/**
 * @module genRhythm
 * Generates a fractal-expanded sequence of note durations.
 *
 * The algorithm mirrors {@link genMelody} but operates on rhythm values:
 * - 4 = quarter note
 * - 8 = eighth note
 * - 16 = sixteenth note
 *
 * Each duration maps to a fixed sub-pattern, creating self-similar rhythms.
 */

import type { Duration } from "./types.js";

/**
 * Fixed expansion map for rhythm durations.
 * Each duration expands into a rhythmically equivalent sub-pattern.
 *
 * | Input | Expansion                   | Total value |
 * |-------|-----------------------------|-------------|
 * | 4     | 8,8,4,4,16,16,16,16        | mixed       |
 * | 8     | 16,8,16,4                   | mixed       |
 * | 16    | 8,8,4,4,8,8                 | mixed       |
 */
const RHYTHM_EXPANSION_MAP: ReadonlyMap<Duration, readonly Duration[]> = new Map<Duration, readonly Duration[]>([
  [4, [8, 8, 4, 4, 16, 16, 16, 16]],
  [8, [16, 8, 16, 4]],
  [16, [8, 8, 4, 4, 8, 8]],
]);

/**
 * Recursively expands a rhythm sequence using the expansion map.
 *
 * @param sequence - Input duration sequence.
 * @param depth - Remaining recursion depth.
 * @returns The fully expanded rhythm sequence.
 */
function expandRhythm(sequence: readonly Duration[], depth: number): Duration[] {
  if (depth <= 0) return [...sequence];

  const expanded = sequence.flatMap((duration) => {
    const sub = RHYTHM_EXPANSION_MAP.get(duration);
    if (sub === undefined) {
      return [duration];
    }
    return [...sub];
  });

  return expandRhythm(expanded, depth - 1);
}

/**
 * Generates a fractal-expanded rhythm sequence.
 *
 * @param depth - Number of fractal expansion passes (default: 4).
 *   Starting from [4, 4, 4, 4], each pass expands every duration
 *   according to the expansion map.
 * @returns Array of duration values (4, 8, or 16).
 *
 * @example
 * ```ts
 * const rhythm = generateRhythmSequence();
 * // rhythm might be [16, 8, 16, 4, 8, 8, ...]
 * ```
 */
export function generateRhythmSequence(depth = 4): Duration[] {
  const seed: Duration[] = [4, 4, 4, 4];
  return expandRhythm(seed, depth);
}
