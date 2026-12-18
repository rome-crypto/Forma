import test from "node:test";
import assert from "node:assert/strict";
import { initial, resize, valid, summary } from "./model.js";
test("resize keeps the bottom-left modules aligned", () => {
  const smaller = resize(initial, 2, 2);
  assert.deepEqual(smaller.fronts, [1, 0, 0, 1]);
  assert.deepEqual(resize(smaller, 3, 2).fronts, [1, 0, 0, 0, 1, 0]);
  assert.equal(summary(smaller).total, 472);
  assert(!valid({ ...initial, fronts: [0] }));
});
