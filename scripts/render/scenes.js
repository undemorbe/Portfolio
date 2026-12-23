// Scene list: size, page color, camera, movement and what the contact check needs.
// `p` values are documented in each .glsl file. `bodies` follows the numbering of body() there.
import { drop, hangMobile, layoutRun, RAD, simulateBall } from "./physics.js";

const TAU = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x));
const orbit = (target, dist, az, el) => [
  target[0] + dist * Math.sin(az) * Math.cos(el),
  target[1] + dist * Math.sin(el),
  target[2] + dist * Math.cos(az) * Math.cos(el),
];

export const GESSO = [238, 231, 215];
export const KLEIN = [31, 43, 255];
export const CARBON = [12, 12, 13];
export const PISTACHIO = [196, 216, 180];

/* ---- cascade: the first screen of the main page ---- */

export const RUN = {
  seconds: 5, // length of the loop
  balls: 5,
  ball: { r: 0.36, g: 9.6, tilt: 12 * RAD, bounce: 0.34, v0: 1.33, start: [11.6, 9] },
  first: { right: [12, 6.6], len: 4.6, thick: 0.3 },
  steps: [
    { len: 3.0, thick: 0.3, drop: 1.0, lead: 0.8 },
    { len: 3.2, thick: 0.44, drop: 0.75, lead: 0.8 },
    { len: 2.8, thick: 0.3, drop: 0.7, lead: 0.8 },
    { len: 2.2, thick: 0.3, drop: 0.55, lead: 0.7 },
  ],
};
export function cascade() {
  const boards = layoutRun({ ...RUN.ball, first: RUN.first, steps: RUN.steps });
  const run = simulateBall({ ...RUN.ball, boards, until: () => false, maxTime: RUN.seconds, out: 1 / 480 });
  /** Where ball k is at moment t (0..1): all of them follow one path, a fifth of the loop apart. */
  const at = (t, k) => {
    const s = ((t + k / RUN.balls) % 1) * (run.samples.length - 1);
    const i = Math.floor(s);
    const a = run.samples[i];
    const b = run.samples[Math.min(i + 1, run.samples.length - 1)];
    return { x: a.x + (b.x - a.x) * (s - i), y: a.y + (b.y - a.y) * (s - i), spin: a.spin + (b.spin - a.spin) * (s - i), on: a.on };
  };
  return { boards, run, at };
}
const track = cascade();
const five = [0, 1, 2, 3, 4];

/* ---- stack: six parts land one after another while the page scrolls ---- */

const PARTS = 6;
/** Every part gets its own stretch of the scroll; the last one ends a little before the section does. */
const landing = (t, i) => drop(clamp((t * 1.04 - i / PARTS) * PARTS * 1.12), 6);

/* ---- mobile: hangs in the blue section ---- */

const KNOT = 0.085; // same as in mobile.glsl
/** Everything is cut from one sheet, so a plate weighs as much as its area. */
const AREA = { disc: Math.PI * 1.2 ** 2, half: (Math.PI * 1.0 ** 2) / 2, small: Math.PI * 0.5 ** 2, strip: 0.6 * 1.9 };
export const mobileAt = (t) =>
  hangMobile(
    {
      len: 5.4,
      turn: 0.12 + 0.42 * Math.sin(t * TAU),
      left: { mass: AREA.disc, drop: 0.45, turn: 0.5 + 0.55 * Math.sin(t * TAU + 0.9) },
      right: {
        len: 3.5,
        drop: 0.75,
        turn: 1.6 + 0.85 * Math.sin(t * TAU - 0.7),
        left: { mass: AREA.half, drop: 0.4, turn: 0.35 + 0.6 * Math.sin(t * TAU + 0.4) },
        right: { len: 2.1, drop: 0.7, turn: t * TAU + 0.6, left: { mass: AREA.small, drop: 0.35, turn: t * TAU }, right: { mass: AREA.strip, drop: 0.3, turn: t * TAU + 0.9 } },
      },
    },
    [0, 5.2, 0],
    KNOT,
  );

/* ---- the things on /shelf/: one per project, each makes a full turn ---- */

const SHELF = {
  "tg-mini-app": ["stand", "plane"],
  milo: ["tin", "paint", "brush"],
  xouston: ["board", "ring 1", "ring 2", "ring 3", "ring 4"],
  "q-story": ["globe", "stand"],
  korst: ["head", "handle", "washer", "nut"],
  pora: ["milk", "apple"],
  wallpap: ["frame", "strut"],
  "budini-coffee": ["saucer", "cup", "coffee"],
  ruai: ["bubble"],
  "frontend-roadmap": ["car", "wheelset a", "wheelset b"],
  "flower-cup": ["cup", "soil", "sprout"],
  dirigible: ["ship", "stand"],
  arys: ["base", "pole", "cap", "ball"],
  hornet: ["slab", "cells"],
};
/** The turn starts at a flattering angle, so the first frame works as the still picture. */
const POSE = { "tg-mini-app": -0.6, milo: 0.25, xouston: -0.35, "q-story": 0.35, korst: 0.5, pora: -0.45, wallpap: 0.35, "budini-coffee": 0.45, ruai: 0.4, "frontend-roadmap": 0.65, "flower-cup": 0.3, dirigible: 0.5, arys: 0, hornet: 0.45 };

const onShelf = (slug, bodies) => ({
  glsl: ["shelf/base", `shelf/${slug}`],
  size: [560, 560],
  page: PISTACHIO,
  frames: 72,
  loop: true,
  steady: true,
  key: { pos: [-6, 9, 8], u: [2.6, 0, 2.4], size: 3, color: [16, 15.2, 14.2], aim: [0, 1, 0] },
  bodies,
  bounds: [[-1.9, -0.1, -1.9], [1.9, 3, 1.9]],
  at: (t) => ({
    camera: { pos: orbit([0, 1.24, 0], 14, 0, 0.17), target: [0, 1.24, 0], fov: 0.262, aperture: 0.02, focus: 13.4 },
    p: [POSE[slug] + t * TAU, t * TAU],
  }),
});

export const scenes = {
  cascade: {
    glsl: "cascade",
    size: [1920, 1080],
    page: GESSO,
    frames: 150,
    loop: true,
    shutter: 0.5,
    strips: 3,
    steady: true, // the camera stands still, so the same grain in every frame keeps the shadows calm
    key: { pos: [-7, 13, 9], u: [3.2, 0, 2.8], size: 3.6, color: [16.5, 15.6, 14.3], aim: [0, 2, 0] },
    bodies: [...five.map((i) => `ball ${i}`), ...five.map((i) => `board ${i}`), "post a", "post b", "slab", "column", "arch", "block", "half disc"],
    bounds: [[-12, -0.1, -4], [13, 8, 2]],
    bolted: true, // the check cuts the first board at the frame, so the balance of the whole says nothing
    airborne: (t) => five.filter((k) => track.at(t, k).on === null).map((k) => `ball ${k}`),
    at: (t) => ({
      camera: { pos: orbit([-0.1, 3.8, 0], 30, -0.24, 0.15), target: [-0.1, 3.8, 0], fov: 0.334, aperture: 0.03, focus: 30 },
      p: [...five.flatMap((k) => { const b = track.at(t, k); return [b.x, b.y, b.spin]; }), ...track.boards.flatMap((b) => [b.cx, b.cy, b.hu, b.hv]), RUN.ball.r],
    }),
  },
  stack: {
    glsl: "stack",
    size: [1100, 1100],
    page: CARBON,
    frames: 72,
    key: { pos: [-6, 10, 7], u: [2.6, 0, 2.4], size: 3, color: [16, 15.2, 14], aim: [0, 1, 0] },
    bodies: ["server", "bot", "bridge", "node", "client", "button"],
    bounds: [[-3, -0.1, -3], [3, 9, 3]],
    airborne: (t) => ["server", "bot", "bridge", "node", "client", "button"].filter((_, i) => landing(t, i) > 0.0005),
    at: (t) => ({
      camera: { pos: orbit([0, 1.15, 0], 17, 0.42, 0.42), target: [0, 1.15, 0], fov: 0.335, aperture: 0.03, focus: 16.4 },
      p: [...[0, 1, 2, 3, 4, 5].map((i) => landing(t, i)), 0.35 - 0.6 * t],
    }),
  },
  mobile: {
    glsl: "mobile",
    size: [1200, 900],
    page: KLEIN,
    frames: 240,
    loop: true,
    noFloor: true,
    anchor: "cord to the ceiling",
    key: { pos: [-6, 9, 8], u: [2.8, 0, 2.4], size: 3, color: [16, 15.4, 14.6], aim: [0, 3, 0] },
    bodies: ["cord to the ceiling", "cord 1", "cord 2", "cord 3", "cord 4", "cord 5", "cord 6", "arm 1", "arm 2", "arm 3", "disc", "half disc", "small disc", "strip"],
    bounds: [[-4, 0, -4.5], [6.5, 9, 4.5]],
    at: (t) => {
      const { arms, plates } = mobileAt(t);
      return {
        camera: { pos: orbit([0.85, 4.05, 0], 26, 0.08, 0.02), target: [0.85, 4.05, 0], fov: 0.272, aperture: 0.03, focus: 26 },
        p: [...arms.flatMap((a) => [...a.pivot, a.turn, a.l]), ...arms.map((a) => a.len), ...plates.flatMap((q) => [q.x, q.y, q.z, q.turn]), 4],
      };
    },
  },
  ...Object.fromEntries(Object.entries(SHELF).map(([slug, bodies]) => [slug, onShelf(slug, bodies)])),
};
