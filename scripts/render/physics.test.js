// node --test scripts/render/
import assert from "node:assert/strict";
import { test } from "node:test";
import { drop, hangMobile, nearest } from "./physics.js";
import { cascade, RUN } from "./scenes.js";

const { boards, run, at } = cascade();
const balls = Array.from({ length: RUN.balls }, (_, k) => k);
const moments = Array.from({ length: 1000 }, (_, i) => i / 1000);

test("a ball never sinks into a board or the floor", () => {
  const deepest = Math.min(...run.samples.map((s) => nearest(boards, [s.x, s.y], RUN.ball.r).gap));
  assert.ok(deepest > -1e-6, `sinks by ${-deepest}`);
});

test("a ball that is said to roll really touches its board", () => {
  const widest = Math.max(...run.samples.filter((s) => s.on !== null).map((s) => nearest(boards, [s.x, s.y], RUN.ball.r).gap));
  assert.ok(widest < 1e-6, `hovers by ${widest}`);
});

test("the ball rolls down every board, from the first to the last", () => {
  assert.deepEqual([...new Set(run.samples.map((s) => s.on).filter((id) => id !== null))], boards.map((_, id) => id));
});

test("balls never touch each other", () => {
  for (const t of moments) {
    const now = balls.map((k) => at(t, k));
    for (const a of balls) for (const b of balls.slice(a + 1)) {
      assert.ok(Math.hypot(now[a].x - now[b].x, now[a].y - now[b].y) > 2 * RUN.ball.r, `balls ${a} and ${b} at ${t}`);
    }
  }
});

test("the loop has no seam: a ball starts and ends outside the picture", () => {
  assert.ok(run.samples[0].x > 10.5);
  assert.ok(run.samples.at(-1).x < -10.5);
});

test("a dropped part falls from its height, never goes below its place and ends on it", () => {
  assert.equal(drop(0, 6), 6);
  assert.equal(drop(1, 6), 0);
  for (const t of moments) assert.ok(drop(t, 6) >= 0 && drop(t, 6) <= 6);
});

test("every arm of the mobile is balanced around its string", () => {
  const plate = (mass) => ({ mass, drop: 0.3, turn: 0 });
  const { arms, plates } = hangMobile({ len: 4, turn: 0.4, left: plate(3), right: { len: 2, turn: 1, drop: 0.5, left: plate(1), right: plate(1) } }, [0, 5, 0], 0.1);
  assert.ok(Math.abs(3 * arms[0].l - 2 * (arms[0].len - arms[0].l)) < 1e-9);
  // Seen from above, the common centre of mass is right under the ceiling string.
  const mass = [3, 1, 1];
  for (const axis of ["x", "z"]) assert.ok(Math.abs(plates.reduce((s, p, i) => s + mass[i] * p[axis], 0)) < 1e-9);
});
