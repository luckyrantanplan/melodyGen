# melodyGen

Algorithmic melody generator using **fractal expansion** and **twelve-tone serial techniques**, with [LilyPond](https://lilypond.org/) output for music engraving.

## Features

| Mode | Description |
|------|-------------|
| **Modulatory melody** | Generates a melody that moves through related scales (relative major/minor, dominant, subdominant) using fractal-expanded interval sequences |
| **Serial composition** | Produces a twelve-tone row composition with prime, retrograde, and inverted forms combined with complementary rhythm patterns |
| **CLI interface** | Configurable starting note, scale, range, length, and fractal depth |

## Quick Start

```bash
# Install dependencies
npm install

# Build
npm run build

# Generate a modulatory melody (default)
npm start

# Generate a serial composition
npm run start:serial
```

## CLI Usage

```
node dist/index.js [mode] [options]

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
```

### Examples

```bash
# Short melody starting on D3 in D minor
node dist/index.js modulation --start D3 --length 50 --scale "D minor"

# Melody with wider range and deeper fractal recursion
node dist/index.js modulation --low C2 --high C6 --depth 5

# Twelve-tone serial composition
node dist/index.js serial
```

## How It Works

### Fractal Melody Generation

1. A **seed** of 4 random intervals is created from a weighted pool: `{0, ±1, ±2, ±5}` semitones
2. An **expansion map** assigns each interval a sub-sequence of 5 new intervals
3. The seed is **recursively expanded** through the map `depth` times
4. Output grows as $4 \times 5^{depth}$ intervals (e.g., 2500 at depth 4)

### Fractal Rhythm Generation

Same principle but with note durations (quarter, eighth, sixteenth), using fixed expansion rules:

| Duration | Expands to |
|----------|------------|
| Quarter (4) | `8, 8, 4, 4, 16, 16, 16, 16` |
| Eighth (8) | `16, 8, 16, 4` |
| Sixteenth (16) | `8, 8, 4, 4, 8, 8` |

### Scale Modulation

The modulatory generator constrains notes to scales. When a note falls outside the current scale, it searches related keys:
- **Relative major/minor** (e.g., C major → A minor)
- **Dominant** (e.g., C major → G major)
- **Subdominant** (e.g., C major → F major)

If a match is found, the generator **modulates** to that key.

### LilyPond Output

All output is formatted as [LilyPond](https://lilypond.org/) notation, ready to be compiled into sheet music:

```lilypond
\relative c' {
  c''4 d''8 ees'16 f'4 ...
}
```

## Project Structure

```
src/
├── index.ts                  # CLI entry point
├── types.ts                  # Shared types & configuration
├── utils.ts                  # Random selection utilities
├── genMelody.ts              # Fractal melody interval generator
├── genRhythm.ts              # Fractal rhythm duration generator
├── lilypond.ts               # LilyPond notation converter
├── randomMelodyModulatory.ts # Modulatory melody generator
├── serialComposition.ts      # Twelve-tone serial composer
└── __tests__/                # Unit tests (vitest)
    ├── utils.test.ts
    ├── genMelody.test.ts
    ├── genRhythm.test.ts
    ├── lilypond.test.ts
    └── randomMelodyModulatory.test.ts
```

## Development

```bash
# Type-check
npm run typecheck

# Lint
npm run lint

# Fix lint issues auto
npm run lint:fix

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Full check (typecheck + lint + test)
npm run check
```

## Configuration

### TypeScript

Strict mode enabled with additional checks:
- `noUncheckedIndexedAccess` — indexed access returns `T | undefined`
- `exactOptionalPropertyTypes` — distinguishes `undefined` from missing
- `noImplicitOverride`, `noFallthroughCasesInSwitch`

### ESLint

Uses `typescript-eslint` strict + stylistic presets with additional rules:
- Explicit return types required
- No `any`, no unsafe operations
- Consistent type imports
- Strict boolean expressions
- Prefer `readonly` properties

## Dependencies

| Package | Purpose |
|---------|---------|
| [tonal](https://github.com/tonaljs/tonal) | Music theory (scales, intervals, transposition) |
| TypeScript | Type-safe compilation |

## License

ISC
