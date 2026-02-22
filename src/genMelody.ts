/**
 * @module genMelody
 * Generates a fractal-expanded sequence of melodic intervals (in semitones).
 *
 * The algorithm:
 * 1. Creates a seed array of random intervals from a weighted set.
 * 2. Builds an expansion map: each interval value maps to a random sub-sequence.
 * 3. Recursively expands the seed through the map to produce a long,
 *    self-similar sequence of interval movements.
 */

import type { Semitones } from "./types.js";
import { pickElement } from "./utils.js";

/**
 * Weighted interval pool.
 * - 0 (repeated note) appears once
 * - ±1 (semitone) appears twice
 * - ±2 (whole tone) appears four times (most common)
 * - ±5 (perfect fourth) appears once (large leap, rare)
 */
const INTERVAL_POOL: readonly Semitones[] = [0, 1, 1, 2, 2, 2, 2, 5];

/** Possible direction multipliers. */
const DIRECTIONS: readonly number[] = [-1, 1];

/**
 * Generates an array of `n` random signed intervals.
 *
 * @param n - Number of intervals to produce.
 * @returns Array of signed interval values.
 */
function generateRandomIntervals(n: number): Semitones[] {
  const result: Semitones[] = [];
  for (let i = 0; i < n; i++) {
    result.push(pickElement(INTERVAL_POOL) * pickElement(DIRECTIONS));
  }
  return result;
}

/**
 * Builds a fractal expansion map.
 * Each possible absolute interval value is mapped to a random sub-sequence
 * of 5 intervals, enabling recursive expansion.
 *
 * @returns Map from interval value to its expansion sub-sequence.
 */
function buildExpansionMap(): ReadonlyMap<Semitones, Semitones[]> {
  const map = new Map<Semitones, Semitones[]>();
  // Map each absolute value and its negation
  for (const value of [0, 1, 2, 5]) {
    map.set(value, generateRandomIntervals(5));
    if (value !== 0) {
      map.set(-value, generateRandomIntervals(5));
    }
  }
  return map;
}

/**
 * Recursively expands a sequence using the expansion map.
 *
 * @param sequence - Input interval sequence.
 * @param expansionMap - Map of interval → sub-sequence.
 * @param depth - Remaining recursion depth.
 * @returns The fully expanded sequence.
 */
function expandSequence(
  sequence: readonly Semitones[],
  expansionMap: ReadonlyMap<Semitones, Semitones[]>,
  depth: number,
): Semitones[] {
  if (depth <= 0) return [...sequence];

  const expanded = sequence.flatMap((element) => {
    const sub = expansionMap.get(element);
    if (sub === undefined) {
      // Fallback: keep the element unchanged if not in map
      return [element];
    }
    return sub;
  });

  return expandSequence(expanded, expansionMap, depth - 1);
}

/**
 * Generates a fractal-expanded melodic interval sequence.
 *
 * @param depth - Number of fractal expansion passes (default: 4).
 *   Each pass replaces every interval with its 5-element expansion,
 *   so output length grows as `4 × 5^depth`.
 * @returns Array of signed semitone intervals.
 *
 * @example
 * ```ts
 * const intervals = generateMelodySequence();
 * // intervals might be [2, -1, 0, 5, -2, 1, ...]
 * ```
 */
export function generateMelodySequence(depth = 4): Semitones[] {
  const seed = generateRandomIntervals(4);
  const expansionMap = buildExpansionMap();
  return expandSequence(seed, expansionMap, depth);
}