/**
 * @module index
 * Main entry point — unified CLI for all melody generators.
 *
 * Usage:
 *   node dist/index.js                    # modulatory melody (default)
 *   node dist/index.js serial             # twelve-tone serial composition
 *   node dist/index.js --help             # show help
 */

import { generateMelody, melodyToLilypond } from "./randomMelodyModulatory.js";
import { DEFAULT_CONFIG, type MelodyConfig } from "./types.js";

/** Prints CLI usage instructions. */
function printHelp(): void {
  console.log(`
melodyGen — Algorithmic Melody Generator

Usage:
  npx tsx src/index.ts [mode] [options]
  npm start [-- mode] [-- options]

Modes:
  modulation   Generate a modulatory melody (default)
  serial       Generate a twelve-tone serial composition

Options for 'modulation' mode:
  --start <note>    Starting note (default: C4)
  --length <n>      Number of notes (default: 400)
  --scale <name>    Initial scale (default: "C major")
  --low <note>      Lower bound (default: A2)
  --high <note>     Upper bound (default: A4)
  --depth <n>       Fractal depth (default: 4)

Examples:
  npx tsx src/index.ts
  npx tsx src/index.ts modulation --start D3 --length 200
  npx tsx src/index.ts serial
`.trim());
}

/** Mutable version of MelodyConfig for CLI parsing. */
type MutableMelodyConfig = { -readonly [K in keyof MelodyConfig]: MelodyConfig[K] };

/** Parses CLI arguments into a partial config. */
function parseArgs(args: readonly string[]): Partial<MutableMelodyConfig> & { mode: string } {
  const config: Partial<MutableMelodyConfig> & { mode: string } = { mode: "modulation" };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case "serial":
        config.mode = "serial";
        break;
      case "modulation":
        config.mode = "modulation";
        break;
      case "--start":
        if (next !== undefined) config.startNote = next;
        i++;
        break;
      case "--length":
        if (next !== undefined) config.length = parseInt(next, 10);
        i++;
        break;
      case "--scale":
        if (next !== undefined) config.initialScale = next;
        i++;
        break;
      case "--low":
        if (next !== undefined) config.lowerBound = next;
        i++;
        break;
      case "--high":
        if (next !== undefined) config.upperBound = next;
        i++;
        break;
      case "--depth":
        if (next !== undefined) {
          const d = parseInt(next, 10);
          config.fractalDepth = d;
          config.rhythmDepth = d;
        }
        i++;
        break;
      case "--help":
      case "-h":
        printHelp();
        process.exit(0);
        break;
      default:
        break;
    }
  }

  return config;
}

/** Main entry point. */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const parsed = parseArgs(args);

  if (parsed.mode === "serial") {
    // Dynamically import to avoid loading tonal for serial mode
    const serial = await import("./serialComposition.js");
    // serialComposition runs on import (self-executing)
    void serial;
    return;
  }

  // Modulatory melody mode
  const melodyConfig: MelodyConfig = { ...DEFAULT_CONFIG, ...parsed };
  const melody = generateMelody(melodyConfig);

  console.log(`Generated ${String(melody.length)} notes`);
  console.log("Melody:", melody.join(", "));

  const lilypond = melodyToLilypond(melody);
  console.log("\nLilyPond Snippet:\n");
  console.log(lilypond);
}

void main();
