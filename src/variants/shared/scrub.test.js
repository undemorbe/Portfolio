import assert from "node:assert/strict";
import { test } from "node:test";
import { frameAt, loadOrder, nearestLoaded, pinProgress } from "./scrub.ts";

test("pinProgress runs from 0 to 1 while the section travels past the viewport", () => {
  const at = (top) => pinProgress({ top, height: 3000 }, 1000);
  assert.equal(at(400), 0); // not reached yet
  assert.equal(at(0), 0);
  assert.equal(at(-1000), 0.5);
  assert.equal(at(-2000), 1);
  assert.equal(at(-5000), 1);
});

test("pinProgress can start while the section is still coming up", () => {
  const at = (top) => pinProgress({ top, height: 3000 }, 1000, 500);
  assert.equal(at(500), 0);
  assert.equal(at(0), 0.2);
  assert.equal(at(-2000), 1);
});

test("pinProgress shows the end when there is nothing to scroll", () => {
  assert.equal(pinProgress({ top: 0, height: 800 }, 800), 1);
});

test("frameAt holds the first and the last frame and covers everything between", () => {
  assert.equal(frameAt(0, 72, 0.08), 0);
  assert.equal(frameAt(0.08, 72, 0.08), 0);
  assert.equal(frameAt(0.5, 73, 0.08), 36);
  assert.equal(frameAt(0.92, 72, 0.08), 71);
  assert.equal(frameAt(1, 72, 0.08), 71);
});

test("loadOrder names every frame once and starts with the ends", () => {
  const order = loadOrder(72);
  assert.deepEqual(order.slice(0, 2), [0, 71]);
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: 72 }, (_, i) => i));
});

test("loadOrder: after the first dozen frames no gap is wider than 16", () => {
  const early = loadOrder(72).slice(0, 12).sort((a, b) => a - b);
  const gaps = early.slice(1).map((frame, i) => frame - early[i]);
  assert.ok(Math.max(...gaps) <= 16, `widest gap ${Math.max(...gaps)}`);
});

test("loadOrder copes with one frame and with none", () => {
  assert.deepEqual(loadOrder(1), [0]);
  assert.deepEqual(loadOrder(0), []);
});

test("nearestLoaded picks the closest frame that has arrived", () => {
  const loaded = new Set([0, 10, 71]);
  assert.equal(nearestLoaded(loaded, 0), 0);
  assert.equal(nearestLoaded(loaded, 8), 10);
  assert.equal(nearestLoaded(loaded, 60), 71);
  assert.equal(nearestLoaded(new Set(), 5), null);
});
