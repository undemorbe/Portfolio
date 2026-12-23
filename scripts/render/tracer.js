import { alone, canvas, gl, params, plainProgram, sceneProgram, target } from "./gl.js";
import { scenes } from "./scenes.js";

const status = document.querySelector("#status");

const linear = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scaleTo = (v, len) => { const l = Math.hypot(...v); return v.map((x) => (x / l) * len); };

/** Softbox aimed at `aim` (default: near the origin). cross(u, v) must point away from the subject. */
function softbox({ pos, u, size, aim = [0, 1.5, 0] }) {
  const away = pos.map((x, i) => x - aim[i]);
  const right = scaleTo(cross(u, away), size);
  return { u: scaleTo(cross(right, away), size), v: scaleTo(right, size) };
}

let current = null;
async function load(name) {
  current = { name, scene: scenes[name], trace: await sceneProgram("core", name), denoise: await plainProgram("denoise"), resolve: await plainProgram("resolve") };
}

const idle = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
/** Waits for the GPU, so work never piles up and the browser stays alive. */
async function finish() {
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  while (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await idle();
  gl.deleteSync(s);
}

function bindTextures(p, named) {
  Object.entries(named).forEach(([name, texture], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(p, name), i);
  });
}

/** Filters the raw sums; returns the target that holds the clean light and shadow. */
function clean(p, sums, w, h, spp) {
  const [tObject, tFloor, tEmpty, tNormal, tAlbedo] = sums.textures;
  let from = target(w, h, gl.RGBA16F, 2);
  let to = target(w, h, gl.RGBA16F, 2);
  gl.useProgram(p);
  gl.uniform1f(gl.getUniformLocation(p, "uSamples"), spp);
  [0, 1, 2, 4, 8].forEach((step, i) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
    bindTextures(p, { tObject, tFloor, tEmpty, tNormal, tAlbedo, tLight: from.textures[0], tShadow: from.textures[1] });
    gl.uniform1i(gl.getUniformLocation(p, "uStep"), step);
    gl.uniform1f(gl.getUniformLocation(p, "uSigma"), 0.7 / 2 ** i);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [from, to] = [to, from];
  });
  to.free();
  return from;
}

/** Renders one moment of a scene (t: 0..1) onto the canvas. */
export async function render(name, t, { spp = 32, scale = 1, seed = 1, still = false } = {}) {
  if (current?.name !== name) await load(name);
  const { scene, trace, denoise, resolve } = current;
  const [w, h] = scene.size.map((x) => Math.round(x * scale));
  canvas.width = w;
  canvas.height = h;
  const { camera, p } = scene.at(t);
  const box = softbox(scene.key);

  const acc = target(w, h, gl.RGBA32F, 5);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(trace);
  const loc = (n) => gl.getUniformLocation(trace, n);
  gl.uniform2f(loc("uRes"), w, h);
  gl.uniform1i(loc("uSeed"), seed);
  gl.uniform3fv(loc("uCamPos"), camera.pos);
  gl.uniform3fv(loc("uCamTarget"), camera.target);
  gl.uniform1f(loc("uFov"), camera.fov);
  gl.uniform1f(loc("uAperture"), camera.aperture ?? 0);
  gl.uniform1f(loc("uFocus"), camera.focus ?? 10);
  gl.uniform1fv(loc("uP"), params(p));
  gl.uniform3fv(loc("uFloor"), (scene.floor ?? scene.page).map(linear));
  gl.uniform1f(loc("uHasFloor"), scene.noFloor ? 0 : 1);
  gl.uniform3fv(loc("uLightPos"), scene.key.pos);
  gl.uniform3fv(loc("uLightU"), box.u);
  gl.uniform3fv(loc("uLightV"), box.v);
  gl.uniform3fv(loc("uLightCol"), scene.key.color);
  gl.uniform1i(loc("uBounces"), scene.bounces ?? 7);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  // A heavy scene draws each sample in strips: the system kills the GPU process when one draw takes too long.
  const strips = scene.strips ?? 1;
  gl.enable(gl.SCISSOR_TEST);
  // An open shutter spreads the samples over a slice of time: moving things blur like on film.
  const slice = still ? 0 : (scene.shutter ?? 0) / scene.frames;
  for (let i = 0; i < spp; i++) {
    gl.uniform1i(loc("uSample"), i);
    if (slice) gl.uniform1fv(loc("uP"), params(scene.at((t + (slice * ((i * 0.618034) % 1))) % 1).p));
    for (let k = 0; k < strips; k++) {
      const from = Math.round((h * k) / strips);
      gl.scissor(0, from, w, Math.round((h * (k + 1)) / strips) - from);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (strips > 1) await finish();
    }
    if (i % 4 === 3) await finish();
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.disable(gl.BLEND);
  if (gl.isContextLost()) throw new Error(`The GPU gave up on "${name}": raise its "strips" in scenes.js`);

  const light = clean(denoise, acc, w, h, spp);
  const out = target(w, h, gl.RGBA8, 1);
  gl.useProgram(resolve);
  bindTextures(resolve, { tLight: light.textures[0], tShadow: light.textures[1], tAlbedo: acc.textures[4] });
  gl.uniform3fv(gl.getUniformLocation(resolve, "uPage"), scene.page.map((c) => c / 255));
  gl.uniform1f(gl.getUniformLocation(resolve, "uSamples"), spp);
  gl.uniform1f(gl.getUniformLocation(resolve, "uExposure"), scene.exposure ?? 1);
  gl.uniform1i(gl.getUniformLocation(resolve, "uAlpha"), scene.alpha ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.fbo);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  acc.free();
  light.free();
  out.free();
  return { w, h };
}

/** Hands the canvas to the server, which stores it as .render/<name>/<index>.png. */
async function save(name, index) {
  const png = await new Promise((done) => canvas.toBlob(done, "image/png"));
  const res = await fetch(`/frames/${name}/${index}`, { method: "POST", body: png });
  if (!res.ok) throw new Error(await res.text());
}

const shoot = alone(async (name, index, t, options) => {
  await render(name, t, options);
  await save(name, index);
});

/** Renders every frame of a scene and stores them. Skips finished ones. */
export async function renderAll(name, { spp = 160, scale = 1 } = {}) {
  const { frames, loop } = scenes[name];
  const last = loop ? frames : frames - 1; // a loop must not repeat its first moment
  const done = new Set(await (await fetch(`/frames/${name}`)).json());
  const started = performance.now();
  let made = 0;
  for (let i = 0; i < frames; i++) {
    if (done.has(i)) continue;
    await shoot(name, i, last > 0 ? i / last : 0, { spp, scale, seed: scenes[name].steady ? 1 : i + 1 });
    made++;
    status.textContent = `${name} ${i + 1}/${frames} · ${((performance.now() - started) / made / 1000).toFixed(1)}s per frame`;
  }
  return made;
}

/** Several moments of one or more scenes on one sheet, stored as .render/sheets/<index>.png. */
export const sheet = alone(async (index, shots, { spp = 24, scale = 0.35, cols = 3 } = {}) => {
  const tiles = [];
  for (const [name, t] of shots) {
    await render(name, t, { spp, scale, still: true });
    tiles.push(await createImageBitmap(canvas));
  }
  const w = Math.max(...tiles.map((b) => b.width));
  const h = Math.max(...tiles.map((b) => b.height));
  const page = new OffscreenCanvas(w * Math.min(cols, tiles.length), h * Math.ceil(tiles.length / cols));
  const ctx = page.getContext("2d");
  tiles.forEach((b, i) => ctx.drawImage(b, (i % cols) * w, Math.floor(i / cols) * h));
  const res = await fetch(`/frames/sheets/${index}`, { method: "POST", body: await page.convertToBlob({ type: "image/png" }) });
  if (!res.ok) throw new Error(await res.text());
  return `${page.width}x${page.height}`;
});
