// WebGL2 plumbing shared by the tracer and the contact check.
import { scenes } from "./scenes.js";

const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }`;

export const canvas = document.querySelector("canvas");
export const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true });
if (!gl?.getExtension("EXT_color_buffer_float") || !gl.getExtension("EXT_float_blend")) throw new Error("Needs WebGL2 with float render targets");

const text = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
};

export function program(frag) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, `#version 300 es\n${frag}`]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

const STUDIO = `
vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.62, 0.58, 0.52), vec3(0.95, 0.97, 1.0), smoothstep(-0.2, 0.9, rd.y));
  c += 2.4 * smoothstep(0.06, 0.02, abs(rd.x + 0.72)) * smoothstep(0.0, 0.2, rd.y);
  return c * 0.62;
}
`;

/** Compiles `core` (a shader with SHAPES and SCENE markers) for one scene. */
export async function sceneProgram(core, name) {
  const scene = scenes[name];
  if (!scene) throw new Error(`No scene "${name}"`);
  const files = [core, "shapes", ...[scene.glsl].flat().map((f) => `scenes/${f}`)];
  const [main, shapes, ...parts] = await Promise.all(files.map((f) => text(`${f}.glsl`)));
  const own = parts.join("\n");
  const body = own.includes("vec3 env(") ? own : own + STUDIO;
  return program(main.replace("//SHAPES", () => shapes).replace("//SCENE", () => body));
}
export const plainProgram = async (name) => program(await text(`${name}.glsl`));

export function target(w, h, format, count) {
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  const textures = Array.from({ length: count }, (_, i) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
    return t;
  });
  gl.drawBuffers(textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  return { fbo, textures, free: () => { gl.deleteFramebuffer(fbo); textures.forEach((t) => gl.deleteTexture(t)); } };
}

/** The numbers a scene hands to its shader, padded to the size of uP. */
export const params = (p) => Float32Array.from({ length: 64 }, (_, i) => p[i] ?? 0);

let queue = Promise.resolve();
/** One job on the GPU at a time: a long render lets a preview or a check in between its frames. */
export const alone = (job) => (...args) => {
  const mine = queue.then(() => job(...args));
  queue = mine.catch(() => {});
  return mine;
};
