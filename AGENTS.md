# AGENTS.md — AI Agent Instructions

Optimized context for AI coding agents working on this project.

## Project

**melodyGen** — TypeScript algorithmic melody generator. Outputs LilyPond notation.

## Stack

- TypeScript 5.9+ (ESM, strict mode), run via **tsx** (no build step)
- Node.js 22+
- tonal (music theory)
- node:test + node:assert/strict (tests)
- ESLint + typescript-eslint (strictTypeChecked + stylisticTypeChecked)

## Architecture

```
src/types.ts         → Types, MelodyConfig, defaults
src/utils.ts         → pickElement, seeded RNG
src/genMelody.ts     → Fractal interval sequence (exports generateMelodySequence)
src/genRhythm.ts     → Fractal rhythm sequence (exports generateRhythmSequence)
src/lilypond.ts      → Note→LilyPond conversion (octaveToLilypond, noteToLilypond, wrapInRelative)
src/randomMelodyModulatory.ts → Main generator (exports generateMelody, melodyToLilypond)
src/serialComposition.ts      → Twelve-tone serial composer (self-executing)
src/index.ts         → CLI entry point
test/                → Unit tests (separate from src)
```

## Key Types

```ts
type Semitones = number;
type Duration = 4 | 8 | 16;
interface MelodyConfig {          // All fields readonly
  startNote: string; length: number;
  lowerBound: string; upperBound: string;
  initialScale: string;
  fractalDepth: number; rhythmDepth: number;
}
```

## Commands

| Task | Command |
|------|---------|
| Run | `npm start` |
| Test | `npm test` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Full CI | `npm run check` |

## Conventions

- ESM imports with `.js` extension (even for `.ts` files)
- All exports have JSDoc; explicit return types
- `readonly` on interface properties and function params
- No `any` — use generics or specific types
- Tests: `node:test` with `await describe` / `await it` + `node:assert/strict`
- No ESLint rule overrides — fix code to satisfy strict rules
- File naming: camelCase; constants: UPPER_CASE

## Common Patterns

**Adding a new generator:**
1. Create `src/myGenerator.ts` with exported pure function
2. Add tests in `test/myGenerator.test.ts`
3. Wire into `src/index.ts` CLI if needed
4. Run `npm run check` before committing

**Modifying expansion maps:**
- Melody intervals: `genMelody.ts` → `INTERVAL_POOL`, `buildExpansionMap()`
- Rhythm durations: `genRhythm.ts` → `RHYTHM_EXPANSION_MAP`

**LilyPond changes:**
- Conversion logic in `src/lilypond.ts`
- Octave mapping: `octaveToLilypond()`
- Accidentals: `accidentalToLilypond()`
