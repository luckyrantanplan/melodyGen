import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  octaveToLilypond,
  accidentalToLilypond,
  noteToLilypond,
  wrapInRelative,
} from "../src/lilypond.js";

await describe("octaveToLilypond", async () => {
  await it("should map octave 1 to comma", () => {
    assert.strictEqual(octaveToLilypond("1"), ",");
  });

  await it("should map octave 2 to empty string", () => {
    assert.strictEqual(octaveToLilypond("2"), "");
  });

  await it("should map octave 3 to single quote", () => {
    assert.strictEqual(octaveToLilypond("3"), "'");
  });

  await it("should map octave 4 to double quote", () => {
    assert.strictEqual(octaveToLilypond("4"), "''");
  });

  await it("should return empty string for unknown octave", () => {
    assert.strictEqual(octaveToLilypond("9"), "");
  });
});

await describe("accidentalToLilypond", async () => {
  await it("should return empty for natural notes (2 chars)", () => {
    assert.strictEqual(accidentalToLilypond("C4"), "");
  });

  await it("should return 'es' for flat notes", () => {
    assert.strictEqual(accidentalToLilypond("Bb3"), "es");
  });

  await it("should return 'is' for sharp notes", () => {
    assert.strictEqual(accidentalToLilypond("F#5"), "is");
  });
});

await describe("noteToLilypond", async () => {
  await it("should convert C4 with duration 4 to c''4", () => {
    assert.strictEqual(noteToLilypond("C4", 4), "c''4");
  });

  await it("should convert Bb3 with duration 8 to bes'8", () => {
    assert.strictEqual(noteToLilypond("Bb3", 8), "bes'8");
  });

  await it("should convert F#5 with duration 16 to fis'''16", () => {
    assert.strictEqual(noteToLilypond("F#5", 16), "fis'''16");
  });
});

await describe("wrapInRelative", async () => {
  await it("should wrap tokens in a \\relative block", () => {
    const result = wrapInRelative(["c''4", "d''8"]);
    assert.ok(result.includes("\\relative c'"));
    assert.ok(result.includes("c''4 d''8"));
    assert.ok(result.includes("}"));
  });

  await it("should break lines at the specified interval", () => {
    const tokens = Array.from({ length: 5 }, (_, i) => `c${String(i)}`);
    const result = wrapInRelative(tokens, 3);
    const lines = result.split("\n");
    assert.strictEqual(lines.length, 4);
  });
});
