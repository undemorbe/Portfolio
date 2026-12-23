// Are the contacts right? Nothing may sink into anything else and nothing may hang in the air.
import { alone, gl, params, sceneProgram, target } from "./gl.js";
import { scenes } from "./scenes.js";

const GRID = 64; // points per side of a sampled box
const SIDE = GRID * Math.ceil(Math.sqrt(GRID));
const STARTS = 6; // how many separate dips of the coarse pass are followed down
export const SINK = 0.004; // deepest allowed overlap, scene units (objects are 2-3 units tall)
export const GAP = 0.004; // widest gap that still counts as touching

function sampler(p) {
  const loc = (n) => gl.getUniformLocation(p, n);
  const values = new Float32Array(SIDE * SIDE * 4);
  return (from, size, { body, mask = 0 }) => {
    gl.uniform3fv(loc("uFrom"), from);
    gl.uniform3fv(loc("uSize"), size);
    gl.uniform1i(loc("uBody"), body);
    gl.uniform1i(loc("uMask"), mask);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, SIDE, SIDE, gl.RGBA, gl.FLOAT, values);
    return values;
  };
}

function place(index, from, size) {
  const x = index % SIDE;
  const y = Math.floor(index / SIDE);
  const g = [x % GRID, y % GRID, Math.floor(y / GRID) * (SIDE / GRID) + Math.floor(x / GRID)];
  return g.map((v, i) => from[i] + (size[i] * v) / (GRID - 1));
}

/** Lowest points of the sampled field that lie well apart from each other. */
function dips(values, from, size, count) {
  const found = [];
  const apart = (at) => found.every((f) => f.at.some((v, k) => Math.abs(v - at[k]) > (size[k] / GRID) * 4));
  while (found.length < count) {
    let low = null;
    for (let i = 0; i < SIDE * SIDE; i++) {
      const value = values[i * 4];
      if (value >= (low?.value ?? 1e4)) continue;
      const at = place(i, from, size);
      if (apart(at)) low = { at, value, a: values[i * 4 + 1], b: values[i * 4 + 2] };
    }
    if (!low) break;
    found.push(low);
  }
  return found;
}

/** Global minimum of the field: a coarse pass, then every dip is zoomed in on. */
function lowest(sample, [from, to], query) {
  const size = to.map((v, i) => v - from[i]);
  let best = null;
  for (const start of dips(sample(from, size, query), from, size, STARTS)) {
    let hit = start;
    let span = size;
    for (let level = 0; level < 4; level++) {
      span = span.map((v) => v / 10);
      const corner = hit.at.map((v, i) => v - span[i] / 2);
      const next = dips(sample(corner, span, query), corner, span, 1)[0];
      if (next && next.value <= hit.value) hit = next;
    }
    if (!best || hit.value < best.value) best = hit;
  }
  return best;
}

/** Does the pile of `mask` bodies stand? Its centre of mass must be above the area it stands on. */
function balance(sample, bounds, mask) {
  const [from, to] = bounds;
  const size = to.map((v, i) => v - from[i]);
  const solid = sample(from, size, { body: -2, mask });
  let mass = 0;
  const centre = [0, 0, 0];
  for (let i = 0; i < SIDE * SIDE; i++) {
    if (solid[i * 4] > 0) continue;
    mass++;
    for (let k = 0; k < 3; k++) centre[k] += solid[i * 4 + 1 + k];
  }
  const com = centre.map((v) => v / mass);
  const flat = sample([from[0], 0.004, from[2]], [size[0], 0, size[2]], { body: -2, mask });
  const feet = [];
  for (let i = 0; i < SIDE * SIDE; i++) if (flat[i * 4] <= 0.004) feet.push([flat[i * 4 + 1], flat[i * 4 + 3]]);
  // Inside the hull of the feet: no direction has all the feet on one side of the centre of mass.
  let margin = Infinity;
  for (let a = 0; a < 360; a += 5) {
    const d = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const reach = Math.max(...feet.map((f) => f[0] * d[0] + f[1] * d[1]));
    margin = Math.min(margin, reach - (com[0] * d[0] + com[2] * d[1]));
  }
  return { com: com.map((v) => +v.toFixed(3)), margin: +margin.toFixed(3) };
}

/** Checks one moment. Returns the deepest overlap and the bodies that hang in the air. */
async function examine(name, t = 0, { program: ready } = {}) {
  const scene = scenes[name];
  const p = ready ?? (await sceneProgram("check", name));
  const out = target(SIDE, SIDE, gl.RGBA32F, 1);
  gl.viewport(0, 0, SIDE, SIDE);
  gl.disable(gl.BLEND);
  gl.useProgram(p);
  gl.uniform1fv(gl.getUniformLocation(p, "uP"), params(scene.at(t).p));
  gl.uniform1i(gl.getUniformLocation(p, "uGrid"), GRID);
  gl.uniform1f(gl.getUniformLocation(p, "uHasFloor"), scene.noFloor ? 0 : 1);
  const sample = sampler(p);

  const deep = lowest(sample, scene.bounds, { body: -1 });
  const names = ["floor", ...scene.bodies];
  const free = new Set(scene.airborne?.(t) ?? []);
  const held = new Set(scene.noFloor ? [scene.anchor] : ["floor"]);
  const gaps = {};
  for (let grew = true; grew; ) {
    grew = false;
    const mask = names.reduce((m, n, i) => (held.has(n) ? m | (1 << i) : m), 0);
    names.forEach((n, i) => {
      if (i === 0 || held.has(n) || free.has(n)) return;
      const near = lowest(sample, scene.bounds, { body: i, mask });
      gaps[n] = { gap: near.value, to: names[near.a] };
      if (near.value <= GAP) { held.add(n); grew = true; }
    });
  }
  const loose = names.filter((n, i) => i > 0 && !held.has(n) && !free.has(n)).map((n) => `${n} (${gaps[n].gap.toFixed(3)} above ${gaps[n].to})`);
  const standing = names.reduce((m, n, i) => (i > 0 && held.has(n) ? m | (1 << i) : m), 0);
  const stand = scene.noFloor || scene.bolted || !standing ? null : balance(sample, scene.bounds, standing);
  out.free();
  const overlap = Math.max(0, -deep.value);
  const ok = overlap <= SINK && loose.length === 0 && (!stand || stand.margin > 0.02);
  return { name, t, ok, overlap: +overlap.toFixed(4), pair: `${names[deep.a]} / ${names[deep.b]}`, at: deep.at.map((v) => +v.toFixed(2)), loose, stand };
}

export const contacts = alone(examine);

/** Checks several moments of a scene and keeps the worst. */
export const contactsOver = alone(async (name, count) => {
  const program = await sceneProgram("check", name);
  const { frames, loop } = scenes[name];
  const n = Math.min(count, frames);
  const results = [];
  for (let i = 0; i < n; i++) results.push(await examine(name, n > 1 ? i / (loop ? n : n - 1) : 0, { program }));
  const bad = results.filter((r) => !r.ok);
  const worst = results.reduce((a, b) => (b.overlap > a.overlap ? b : a));
  return { name, moments: n, ok: bad.length === 0, bad: bad.slice(0, 5), worst };
});
