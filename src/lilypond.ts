/**
 * @module lilypond
 * Converts internal note/rhythm representations to LilyPond notation.
 */

/**
 * Maps an octave number (scientific pitch) to a LilyPond octave suffix.
 *
 * | Octave | LilyPond |
 * |--------|----------|
 * | 1      | `,`      |
 * | 2      | (none)   |
 * | 3      | `'`      |
 * | 4      | `''`     |
 * | 5      | `'''`    |
 * | 6      | `''''`   |
 * | 7      | `'''''`  |
 *
 * @param octave - The octave number as a string character.
 * @returns The LilyPond octave indicator.
 */
export function octaveToLilypond(octave: string): string {
  switch (octave) {
    case "1": return ",";
    case "2": return "";
    case "3": return "'";
    case "4": return "''";
    case "5": return "'''";
    case "6": return "''''";
    case "7": return "'''''";
    default: return "";
  }
}

/**
 * Converts an accidental in a note name to LilyPond notation.
 *
 * - No accidental → `""`
 * - Flat (`b`) → `"es"`
 * - Sharp (`#`) → `"is"`
 *
 * @param note - A note name in scientific pitch notation (e.g. "C4", "Bb3", "F#5").
 * @returns The LilyPond accidental suffix.
 */
export function accidentalToLilypond(note: string): string {
  if (note.length <= 2) {
    return "";
  }
  if (note[1] === "b") {
    return "es";
  }
  return "is";
}

/**
 * Converts a single note (scientific pitch) and duration to LilyPond token.
 *
 * @param note - Note in scientific notation (e.g. "C4", "Eb3").
 * @param duration - LilyPond duration denominator (4, 8, 16).
 * @returns LilyPond token string (e.g. "c''4", "ees'8").
 */
export function noteToLilypond(note: string, duration: number): string {
  const letter = note[0]?.toLowerCase() ?? "c";
  const octave = note[note.length - 1] ?? "4";
  const accidental = accidentalToLilypond(note);
  const octaveSuffix = octaveToLilypond(octave);
  return `${letter}${accidental}${octaveSuffix}${String(duration)}`;
}

/**
 * Wraps a sequence of LilyPond tokens in a `\relative` block.
 *
 * @param tokens - Array of LilyPond note tokens.
 * @param notesPerLine - Number of tokens per line for readability (default: 24).
 * @returns Complete LilyPond `\relative` snippet.
 */
export function wrapInRelative(tokens: readonly string[], notesPerLine = 24): string {
  const lines: string[] = [];
  for (let i = 0; i < tokens.length; i += notesPerLine) {
    lines.push(`  ${tokens.slice(i, i + notesPerLine).join(" ")}`);
  }
  return `\\relative c' {\n${lines.join("\n")}\n}`;
}
