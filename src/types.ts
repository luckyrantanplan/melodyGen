/**
 * @module types
 * Shared type definitions for the melody generator.
 */

/** MIDI note number (0–127). */
export type MidiNote = number;

/** Interval in semitones (positive = up, negative = down). */
export type Semitones = number;

/** Note duration denominator in LilyPond (4 = quarter, 8 = eighth, 16 = sixteenth). */
export type Duration = 4 | 8 | 16;

/** A musical scale descriptor. */
export interface ScaleDescriptor {
  readonly name: string;
  readonly tonic: string;
  readonly type: string;
  readonly notes: readonly string[];
}

/** Configuration for melody generation. */
export interface MelodyConfig {
  /** Starting note in scientific pitch notation (e.g. "C4"). */
  readonly startNote: string;
  /** Maximum number of iteration steps. */
  readonly length: number;
  /** Lowest allowed note (inclusive). */
  readonly lowerBound: string;
  /** Highest allowed note (inclusive). */
  readonly upperBound: string;
  /** Initial scale name (e.g. "C major"). */
  readonly initialScale: string;
  /** Fractal recursion depth for interval sequence. */
  readonly fractalDepth: number;
  /** Fractal recursion depth for rhythm sequence. */
  readonly rhythmDepth: number;
}

/** Default melody generation configuration. */
export const DEFAULT_CONFIG: MelodyConfig = {
  startNote: "C4",
  length: 400,
  lowerBound: "A2",
  upperBound: "A4",
  initialScale: "C major",
  fractalDepth: 4,
  rhythmDepth: 4,
};
