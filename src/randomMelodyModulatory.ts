/**
 * @module randomMelodyModulatory
 * Generates a random melody that modulates between related scales,
 * constrained within a pitch range, using fractal interval sequences.
 *
 * The melody stays within the current scale when possible. When a generated
 * note falls outside the scale, the algorithm searches relative scales
 * (relative major/minor, dominant, subdominant) and modulates if a match
 * is found. Notes outside the pitch range are mirrored (inverted interval).
 *
 * Output is formatted as a LilyPond snippet for engraving.
 */

import { Note, Interval, Scale, Mode } from "tonal";
import { DEFAULT_CONFIG, type MelodyConfig } from "./types.js";
import { generateMelodySequence } from "./genMelody.js";
import { generateRhythmSequence } from "./genRhythm.js";
import { noteToLilypond, wrapInRelative } from "./lilypond.js";

// ---------------------------------------------------------------------------
// Scale utilities
// ---------------------------------------------------------------------------

type TonalScale = ReturnType<typeof Scale.get>;

/**
 * Finds related scales for modulation: relative major/minor, dominant key,
 * and subdominant key.
 *
 * @param scale - The current scale.
 * @returns Array of up to 3 related scales.
 */
function findRelativeScales(scale: TonalScale): TonalScale[] {
  const tonic = scale.tonic; 
  if (tonic == null) return [];

  const scaleType = scale.type;
  const relativeType = scaleType === "major" ? "minor" : "major";
  const relativeTonic = Mode.relativeTonic(relativeType, scaleType, tonic);
  const fifth = Note.transposeFifths(tonic, 1);
  const fourth = Note.transposeFifths(tonic, -1);

  return [
    `${relativeTonic} ${relativeType}`,
    `${fifth} ${scaleType}`,
    `${fourth} ${scaleType}`,
  ].map((name) => Scale.get(name));
}

/**
 * Checks whether a note belongs to a given scale (pitch-class comparison).
 *
 * @param scale - The scale to check against.
 * @param note - The note in scientific notation.
 * @returns `true` if the note's pitch class is in the scale.
 */
function isInScale(scale: TonalScale, note: string): boolean {
  const pitchClass = Note.get(note).pc;
  return scale.notes.some(
    (n) => Interval.semitones(Interval.distance(n, pitchClass)) === 0,
  );
}

/**
 * Checks whether a note's MIDI value falls between two boundary notes.
 *
 * @param note - The note to test.
 * @param lower - Lower boundary note.
 * @param upper - Upper boundary note.
 * @returns `true` if the note is strictly within bounds.
 */
function isNoteInRange(note: string, lower: string, upper: string): boolean {
  const noteMidi = Note.midi(note);
  const lowerMidi = Note.midi(lower);
  const upperMidi = Note.midi(upper);
  if (noteMidi === null || lowerMidi === null || upperMidi === null) return false;

  const lo = Math.min(lowerMidi, upperMidi);
  const hi = Math.max(lowerMidi, upperMidi);
  return noteMidi > lo && noteMidi < hi;
}

// ---------------------------------------------------------------------------
// Melody generation
// ---------------------------------------------------------------------------

/**
 * Attempts to add a candidate note to the melody, modulating if necessary.
 *
 * @param candidate - The candidate note.
 * @param currentScale - The current musical scale.
 * @param melody - The melody array (mutated in place).
 * @returns The (possibly updated) current scale and note after this step.
 */
function tryAddNote(
  candidate: string,
  currentScale: TonalScale,
  melody: string[],
): { note: string; scale: TonalScale } {
  if (isInScale(currentScale, candidate)) {
    melody.push(candidate);
    return { note: candidate, scale: currentScale };
  }

  // Try modulating to a relative scale
  for (const rel of findRelativeScales(currentScale)) {
    if (isInScale(rel, candidate)) {
      melody.push(candidate);
      return { note: candidate, scale: rel };
    }
  }

  // No match found — skip this note
  return { note: melody[melody.length - 1] ?? candidate, scale: currentScale };
}

/**
 * Generates a modulatory melody.
 *
 * @param config - Melody generation configuration.
 * @returns Array of note names in scientific pitch notation.
 */
export function generateMelody(config: MelodyConfig = DEFAULT_CONFIG): string[] {
  let currentNote = config.startNote;
  let currentScale = Scale.get(config.initialScale);
  const melody: string[] = [currentNote];
  const intervals = generateMelodySequence(config.fractalDepth);

  for (let i = 0; i < Math.min(config.length, intervals.length); i++) {
    const interval = intervals[i];
    if (interval === undefined) break;

    const candidateUp = Note.simplify(
      Note.transpose(currentNote, Interval.fromSemitones(interval)),
    );
    const candidateDown = Note.simplify(
      Note.transpose(currentNote, Interval.fromSemitones(-interval)),
    );

    // Choose the candidate that falls within range, preferring upward
    const candidate = isNoteInRange(candidateUp, config.lowerBound, config.upperBound)
      ? candidateUp
      : candidateDown;

    const result = tryAddNote(candidate, currentScale, melody);
    currentNote = result.note;
    currentScale = result.scale;
  }

  return melody;
}

// ---------------------------------------------------------------------------
// LilyPond conversion
// ---------------------------------------------------------------------------

/**
 * Converts a melody to a LilyPond snippet with rhythm.
 *
 * @param melody - Array of note names.
 * @param rhythmDepth - Fractal depth for rhythm generation.
 * @returns LilyPond markup string.
 */
export function melodyToLilypond(melody: readonly string[], rhythmDepth = 4): string {
  const rhythm = generateRhythmSequence(rhythmDepth);

  const tokens = melody.map((note, i) => {
    const duration = rhythm[i % rhythm.length] ?? 4;
    return noteToLilypond(note, duration);
  });

  return wrapInRelative(tokens);
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

/** Run when executed directly. */
function main(): void {
  const melody = generateMelody();
  console.log(`Generated ${String(melody.length)} notes`);
  console.log("Melody:", melody.join(", "));

  const lilypond = melodyToLilypond(melody);
  console.log("\nLilyPond Snippet:\n");
  console.log(lilypond);
}

// Only run main when this file is the entry point
const isMainModule = process.argv[1]?.includes("randomMelodyModulatory") === true;
if (isMainModule) {
  main();
}
