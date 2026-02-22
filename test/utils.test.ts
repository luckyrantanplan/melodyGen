import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickElement, createSeededRng, pickElementSeeded } from "../src/utils.js";

await describe("pickElement", async () => {
  await it("should return an element from the array", () => {
    const arr = [1, 2, 3, 4, 5];
    const result = pickElement(arr);
    assert.ok(arr.includes(result));
  });

  await it("should return the only element of a single-element array", () => {
    assert.strictEqual(pickElement([42]), 42);
  });

  await it("should throw RangeError on empty array", () => {
    assert.throws(() => pickElement([]), RangeError);
  });

  await it("should work with string arrays", () => {
    const arr = ["a", "b", "c"];
    const result = pickElement(arr);
    assert.ok(arr.includes(result));
  });
});

await describe("createSeededRng", async () => {
  await it("should produce deterministic output for the same seed", () => {
    const rng1 = createSeededRng(42);
    const rng2 = createSeededRng(42);
    const results1 = Array.from({ length: 10 }, () => rng1());
    const results2 = Array.from({ length: 10 }, () => rng2());
    assert.deepStrictEqual(results1, results2);
  });

  await it("should produce numbers in [0, 1)", () => {
    const rng = createSeededRng(123);
    for (let i = 0; i < 100; i++) {
      const val = rng();
      assert.ok(val >= 0, `Expected >= 0, got ${String(val)}`);
      assert.ok(val < 1, `Expected < 1, got ${String(val)}`);
    }
  });

  await it("should produce different sequences for different seeds", () => {
    const rng1 = createSeededRng(1);
    const rng2 = createSeededRng(2);
    const results1 = Array.from({ length: 5 }, () => rng1());
    const results2 = Array.from({ length: 5 }, () => rng2());
    assert.notDeepStrictEqual(results1, results2);
  });
});

await describe("pickElementSeeded", async () => {
  await it("should return deterministic picks with seeded RNG", () => {
    const arr = ["a", "b", "c", "d", "e"];
    const rng1 = createSeededRng(99);
    const rng2 = createSeededRng(99);
    const picks1 = Array.from({ length: 10 }, () => pickElementSeeded(arr, rng1));
    const picks2 = Array.from({ length: 10 }, () => pickElementSeeded(arr, rng2));
    assert.deepStrictEqual(picks1, picks2);
  });

  await it("should throw RangeError on empty array", () => {
    const rng = createSeededRng(1);
    assert.throws(() => pickElementSeeded([], rng), RangeError);
  });
});
