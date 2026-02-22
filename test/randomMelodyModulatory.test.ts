import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateMelody, melodyToLilypond } from "../src/randomMelodyModulatory.js";
import type { MelodyConfig } from "../src/types.js";

const SHORT_CONFIG: MelodyConfig = {
  startNote: "C4",
  length: 20,
  lowerBound: "A2",
  upperBound: "A5",
  initialScale: "C major",
  fractalDepth: 1,
  rhythmDepth: 1,
};

await describe("generateMelody", async () => {
  await it("should return a non-empty array starting with the start note", () => {
    const melody = generateMelody(SHORT_CONFIG);
    assert.ok(melody.length > 0);
    assert.strictEqual(melody[0], "C4");
  });

  await it("should respect the length limit", () => {
    const config: MelodyConfig = { ...SHORT_CONFIG, length: 5 };
    const melody = generateMelody(config);
    assert.ok(melody.length <= 6);
  });

  await it("should produce only valid note names", () => {
    const melody = generateMelody(SHORT_CONFIG);
    const notePattern = /^[A-G][b#]?\d$/;
    for (const note of melody) {
      assert.match(note, notePattern);
    }
  });

  await it("should work with different starting scales", () => {
    const config: MelodyConfig = { ...SHORT_CONFIG, initialScale: "D minor" };
    const melody = generateMelody(config);
    assert.ok(melody.length > 0);
  });
});

await describe("melodyToLilypond", async () => {
  await it("should return a string containing \\relative", () => {
    const melody = generateMelody(SHORT_CONFIG);
    const result = melodyToLilypond(melody, 1);
    assert.ok(result.includes("\\relative"));
  });

  await it("should contain a closing brace", () => {
    const melody = generateMelody(SHORT_CONFIG);
    const result = melodyToLilypond(melody, 1);
    assert.ok(result.includes("}"));
  });

  await it("should produce non-empty output for any melody", () => {
    const result = melodyToLilypond(["C4", "D4", "E4"], 1);
    assert.ok(result.length > 10);
  });
});
