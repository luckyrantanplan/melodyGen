import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateMelodySequence } from "../src/genMelody.js";

await describe("generateMelodySequence", async () => {
  await it("should return an array of numbers", () => {
    const seq = generateMelodySequence(1);
    assert.ok(Array.isArray(seq));
    assert.ok(seq.length > 0);
    for (const val of seq) {
      assert.strictEqual(typeof val, "number");
    }
  });

  await it("should grow with increasing depth", () => {
    const shallow = generateMelodySequence(1);
    const deep = generateMelodySequence(2);
    assert.ok(deep.length > shallow.length);
  });

  await it("should contain only values from the interval pool (0, ±1, ±2, ±5)", () => {
    const seq = generateMelodySequence(2);
    const allowedValues = new Set([0, 1, -1, 2, -2, 5, -5]);
    for (const val of seq) {
      assert.ok(allowedValues.has(val), `Unexpected value: ${String(val)}`);
    }
  });

  await it("should return a non-empty result at depth 0", () => {
    const seq = generateMelodySequence(0);
    assert.strictEqual(seq.length, 4);
  });

  await it("should expand seed of 4 elements by factor ~5 per depth level", () => {
    const seq = generateMelodySequence(1);
    assert.strictEqual(seq.length, 20);
  });
});
