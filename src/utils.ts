/**
 * @module utils
 * Shared utility functions for random selection and array generation.
 */

/**
 * Picks a random element from a non-empty array.
 *
 * @typeParam T - Element type.
 * @param array - Source array (must not be empty).
 * @returns A randomly selected element.
 * @throws {RangeError} If the array is empty.
 *
 * @example
 * ```ts
 * pickElement([1, 2, 3]); // => 1, 2, or 3
 * ```
 */
export function pickElement<T>(array: readonly T[]): T {
  if (array.length === 0) {
    throw new RangeError("Cannot pick from an empty array");
  }
  const index = Math.floor(Math.random() * array.length);
  // Safety: index is always in bounds because Math.random() < 1
  return array[index] as T;
}

/**
 * Creates a seeded pseudo-random number generator (mulberry32).
 * Useful for reproducible melody generation.
 *
 * @param seed - Integer seed value.
 * @returns A function that returns pseudo-random numbers in [0, 1).
 *
 * @example
 * ```ts
 * const rng = createSeededRng(42);
 * console.log(rng()); // always the same first value for seed 42
 * ```
 */
export function createSeededRng(seed: number): () => number {
  let state = seed | 0;
  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Picks a random element using a custom RNG function.
 *
 * @typeParam T - Element type.
 * @param array - Source array (must not be empty).
 * @param rng - Function returning a number in [0, 1).
 * @returns A randomly selected element.
 */
export function pickElementSeeded<T>(array: readonly T[], rng: () => number): T {
  if (array.length === 0) {
    throw new RangeError("Cannot pick from an empty array");
  }
  const index = Math.floor(rng() * array.length);
  return array[index] as T;
}
