import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateRhythmSequence } from "../src/genRhythm.js";

await describe("generateRhythmSequence", async () => {
  await it("should return an array of valid durations (4, 8, or 16)", () => {
    const seq = generateRhythmSequence(2);
    const validDurations = new Set([4, 8, 16]);
    for (const val of seq) {
      assert.ok(validDurations.has(val), `Unexpected duration: ${String(val)}`);
    }
  });

  await it("should start from a seed of [4, 4, 4, 4] at depth 0", () => {
    const seq = generateRhythmSequence(0);
    assert.deepStrictEqual(seq, [4, 4, 4, 4]);
  });

  await it("should grow with increasing depth", () => {
    const d1 = generateRhythmSequence(1);
    const d2 = generateRhythmSequence(2);
    assert.ok(d2.length > d1.length);
  });

  await it("should expand deterministically (same input → same output)", () => {
    const a = generateRhythmSequence(3);
    const b = generateRhythmSequence(3);
    assert.deepStrictEqual(a, b);
  });

  await it("depth 1 should expand each quarter into [8,8,4,4,16,16,16,16]", () => {
    const seq = generateRhythmSequence(1);
    assert.strictEqual(seq.length, 32);
    assert.deepStrictEqual(seq.slice(0, 8), [8, 8, 4, 4, 16, 16, 16, 16]);
  });
});
