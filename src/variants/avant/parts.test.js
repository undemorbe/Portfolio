import assert from "node:assert/strict";
import { test } from "node:test";
import { partAt } from "./parts.ts";

test("starts with the first part and ends with the last", () => {
  assert.equal(partAt(0, 6), 0);
  assert.equal(partAt(1, 6), 5);
});

test("passes every part in order, none is skipped", () => {
  const seen = new Set();
  let last = 0;
  for (let p = 0; p <= 1; p += 0.005) {
    const part = partAt(p, 6);
    assert.ok(part >= last);
    last = part;
    seen.add(part);
  }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5]);
});
