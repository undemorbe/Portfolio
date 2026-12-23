// Rigid-body maths behind the animated scenes. No DOM and no WebGL here, so node can test it.
const EPS = 1e-9;

export const RAD = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

/** Closest point of a tilted board (its side view) to `c`, plus whether that point is a corner. */
export function closestOnBoard(board, c) {
  const { cos, sin } = board;
  const dx = c[0] - board.cx;
  const dy = c[1] - board.cy;
  const u = dx * cos + dy * sin;
  const v = -dx * sin + dy * cos;
  const qu = Math.min(board.hu, Math.max(-board.hu, u));
  const qv = Math.min(board.hv, Math.max(-board.hv, v));
  return { point: [board.cx + qu * cos - qv * sin, board.cy + qu * sin + qv * cos], corner: qu !== u && qv !== v, inside: qu === u && qv === v };
}

/** A board given by the right end of its top side. Every board falls to the left by `tilt`. */
export function makeBoard({ right, len, thick, tilt }) {
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const hu = len / 2;
  const hv = thick / 2;
  return { cos, sin, hu, hv, cx: right[0] - hu * cos + hv * sin, cy: right[1] - hu * sin - hv * cos };
}

/** Signed gap between a ball and the nearest solid (boards and the floor y = 0). */
export function nearest(boards, c, r) {
  let best = { gap: c[1] - r, n: [0, 1], corner: false, id: -1 };
  boards.forEach((b, id) => {
    const { point, corner, inside } = closestOnBoard(b, c);
    const d = [c[0] - point[0], c[1] - point[1]];
    const len = Math.hypot(...d);
    const gap = inside ? -r : len - r;
    if (gap < best.gap) best = { gap, n: len > EPS ? [d[0] / len, d[1] / len] : [0, 1], corner, id };
  });
  return best;
}

/**
 * A solid ball that rolls without slipping, flies off edges and bounces.
 * Contacts are resolved exactly: the ball touches a surface or is clear of it, never inside.
 * Returns samples every `out` seconds: { x, y, spin, on } (on: board index, -1 floor, null in the air).
 */
export function simulateBall({ boards, r, g, start, v0, bounce, until, out = 1 / 240, step = 1 / 24000, maxTime = 20 }) {
  const c = [...start];
  // Drop the ball exactly onto the surface under it.
  const first = nearest(boards, c, r);
  c[0] -= first.n[0] * first.gap;
  c[1] -= first.n[1] * first.gap;
  const down = [first.n[1] * -1, first.n[0]]; // tangent pointing left
  const v = [down[0] * v0, down[1] * v0];
  let spin = 0;
  let w = v0 / r; // counter-clockwise when rolling left
  let on = first;
  const samples = [];
  const events = [];
  const every = Math.round(out / step);
  for (let k = 0; k * step <= maxTime; k++) {
    if (k % every === 0) samples.push({ x: c[0], y: c[1], spin, on: on ? on.id : null });
    if (until(c)) return { samples, events, time: k * step, done: true };
    if (on) {
      const n = on.n;
      const tan = [-n[1], n[0]];
      const speed = dot(v, tan);
      const press = g * n[1] - (on.corner ? (speed * speed) / r : 0);
      if (press <= 0) {
        events.push({ t: k * step, type: "leave", id: on.id, x: c[0], y: c[1], v: speed });
        on = null;
      } else {
        // Rolling without slipping: 2/5 of the inertia sits in the spin, hence 5/7.
        const s = speed + (5 / 7) * -g * tan[1] * step;
        c[0] += tan[0] * s * step;
        c[1] += tan[1] * s * step;
        w = s / r;
        spin += w * step;
        const near = nearest(boards, c, r);
        c[0] -= near.n[0] * near.gap;
        c[1] -= near.n[1] * near.gap;
        const t2 = [-near.n[1], near.n[0]];
        v[0] = t2[0] * s;
        v[1] = t2[1] * s;
        on = near;
        continue;
      }
    }
    v[1] -= g * step;
    c[0] += v[0] * step;
    c[1] += v[1] * step;
    spin += w * step;
    const hit = nearest(boards, c, r);
    if (hit.gap > 0) continue;
    c[0] -= hit.n[0] * hit.gap;
    c[1] -= hit.n[1] * hit.gap;
    const vn = dot(v, hit.n);
    if (vn >= 0) continue;
    const tan = [-hit.n[1], hit.n[0]];
    // The surface grips the ball: angular momentum about the contact point is kept.
    const vt = (5 * dot(v, tan) + 2 * w * r) / 7;
    w = vt / r;
    const up = -vn * bounce;
    const settle = up < 0.25;
    events.push({ t: k * step, type: settle ? "settle" : "bounce", id: hit.id, x: c[0], y: c[1], v: vt, vn });
    v[0] = tan[0] * vt + (settle ? 0 : hit.n[0] * up);
    v[1] = tan[1] * vt + (settle ? 0 : hit.n[1] * up);
    if (settle) on = hit;
  }
  return { samples, events, time: maxTime, done: false };
}

/**
 * Lays out a run of boards so that the ball really lands on each one: every next board is put under
 * the point where the parabola from the previous edge comes down.
 * steps: [{ len, thick, drop, lead }] - drop is the fall below the previous edge, lead is how far from
 * the upper end the ball touches down.
 */
export function layoutRun({ first, steps, ...ball }) {
  const boards = [makeBoard({ ...first, tilt: ball.tilt })];
  for (const s of steps) {
    const id = boards.length - 1;
    const { events } = simulateBall({ ...ball, boards, until: (c) => c[1] < -50 || c[0] < -60 });
    const edge = events.find((e) => e.type === "leave" && e.id === id);
    if (!edge) throw new Error(`The ball never leaves board ${id}`);
    const { cos, sin } = boards[id];
    // Flight of the ball's lowest point relative to the board direction, until it is `drop` lower.
    const vx = -cos * edge.v;
    const vy = -sin * edge.v;
    const foot = [edge.x + sin * ball.r, edge.y - cos * ball.r];
    const time = (vy + Math.sqrt(vy * vy + 2 * ball.g * s.drop)) / ball.g;
    const land = [foot[0] + vx * time, foot[1] - s.drop];
    boards.push(makeBoard({ right: [land[0] + cos * s.lead, land[1] + sin * s.lead], len: s.len, thick: s.thick, tilt: ball.tilt }));
  }
  return boards;
}

/** Height of a dropped thing at moment t (0..1): free fall from `h`, then two dying bounces. Never below 0. */
export function drop(t, h, bounce = 0.28) {
  const hops = [1, 2 * bounce, 2 * bounce ** 2];
  let s = Math.min(1, Math.max(0, t)) * hops.reduce((a, b) => a + b);
  if (s <= 1) return h * (1 - s * s);
  s -= 1;
  for (let i = 1; i < hops.length; i++) {
    if (s <= hops[i]) return h * s * (hops[i] - s);
    s -= hops[i];
  }
  return 0;
}

/**
 * A mobile hung so that it stays level: on every arm the pivot sits where left and right weigh the same.
 * tree: { len, turn, drop, left, right } - `left` and `right` are plates { mass, drop, turn } or another arm;
 * `drop` is the length of the string that holds the thing.
 */
export function hangMobile(tree, at, knot) {
  const arms = [];
  const plates = [];
  const weigh = (n) => n.mass ?? weigh(n.left) + weigh(n.right);
  const hang = (n, [x, y, z]) => {
    if (n.mass) {
      plates.push({ x, y: y - knot - n.drop, z, turn: n.turn });
      return;
    }
    const pivot = [x, y - (arms.length ? 2 * knot + n.drop : 0), z];
    const l = (n.len * weigh(n.right)) / (weigh(n.left) + weigh(n.right));
    arms.push({ pivot, turn: n.turn, l, len: n.len });
    const c = Math.cos(n.turn);
    const s = Math.sin(n.turn);
    // Same rotation as rot() in the shader: a point at u along the arm sits at (u cos, u sin) in x, z.
    const end = (u) => [pivot[0] + u * c, pivot[1], pivot[2] + u * s];
    hang(n.left, end(-l));
    hang(n.right, end(n.len - l));
  };
  hang(tree, at);
  return { arms, plates };
}
