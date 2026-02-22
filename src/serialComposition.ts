/**
 * @module serialComposition
 * Generates a twelve-tone serial composition with LilyPond output.
 *
 * Uses a tone row and its inversion combined with two rhythm patterns
 * (prime and retrograde) to produce four sections:
 * 1. Prime row + prime rhythm
 * 2. Retrograde row + prime rhythm
 * 3. Retrograde row + retrograde rhythm
 * 4. Inversed row + retrograde rhythm
 */

// ---------------------------------------------------------------------------
// Tone rows
// ---------------------------------------------------------------------------

/** Prime form of the twelve-tone row. */
const SERIAL_ROW: readonly string[] = [
  "c", "cis", "fis", "d", "g", "gis", "a", "dis", "b", "e", "ais", "f",
];

/** Inversion of the row. */
const INVERSED_ROW: readonly string[] = [
  "c", "b", "ges", "bes", "f", "e", "es", "g", "ais", "a", "dis", "fis",
];

// ---------------------------------------------------------------------------
// Rhythm patterns
// ---------------------------------------------------------------------------

/** Prime rhythm pattern (LilyPond rhythm tokens; `x` = pitch placeholder). */
const PRIME_RHYTHM: readonly string[] = [
  "r8 x16", "x16", "x8 r8", "x16.", "x32",
  "r8 r8 x8", "\\tuplet 3/2 { x8", "x8", "x8 }",
];

/** Retrograde rhythm pattern. */
const RETROGRADE_RHYTHM: readonly string[] = [
  "\\tuplet 3/2 { x8", "x8", "x8 }", "r8 r8 x8", "x32",
  "x16.", "x8 r8", "x16", "r8 x16",
];

// ---------------------------------------------------------------------------
// Generation helpers
// ---------------------------------------------------------------------------

/**
 * Generates one section of serial melody by cycling the tone row through
 * the rhythm pattern.
 *
 * @param row - The tone row to use.
 * @param rhythm - The rhythm pattern (with `x` placeholders).
 * @param repetitions - How many full cycles of the rhythm pattern (default: 8).
 * @returns LilyPond tokens for this section.
 */
function generateSection(
  row: readonly string[],
  rhythm: readonly string[],
  repetitions = 8,
): string[] {
  const totalNotes = rhythm.length * repetitions;
  const tokens: string[] = [];

  for (let i = 0; i < totalNotes; i++) {
    const rhythmToken = rhythm[i % rhythm.length] ?? "";
    const pitch = `${row[i % row.length] ?? "c"}'`;
    tokens.push(rhythmToken.replace("x", pitch));
  }

  return tokens;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

/** Generates the full serial composition and prints it. */
function main(): void {
  const sections: string[][] = [];

  // Section 1: Prime row + prime rhythm
  sections.push(generateSection(SERIAL_ROW, PRIME_RHYTHM));

  // Section 2: Retrograde row (reverse of prime) + prime rhythm
  const retrogradeRow = [...SERIAL_ROW].reverse();
  sections.push(generateSection(retrogradeRow, PRIME_RHYTHM));

  // Section 3: Retrograde row + retrograde rhythm
  sections.push(generateSection(retrogradeRow, RETROGRADE_RHYTHM));

  // Section 4: Inversed row + retrograde rhythm
  sections.push(generateSection(INVERSED_ROW, RETROGRADE_RHYTHM));

  const output = sections.map((s) => s.join(" ")).join("\n\n");
  console.log(output);
}

main();
