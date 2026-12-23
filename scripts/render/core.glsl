// Path tracer core, taken over from my own milostudio/avant renderer. A scene file is pasted in below
// (see SCENE marker) and provides:
//   const int BODIES                      how many separate things there are
//   vec2 body(int i, vec3 p)              distance to one of them, material id (0 is the floor)
//   void surface(int id, vec3 p, vec3 n)  fills the g* material globals
//   vec3 env(vec3 rd)                     optional: studio backdrop seen by bounced light
// The picture and the contact check (check.glsl) use the same body(), so what is checked is what is shown.
precision highp float;
precision highp int;

uniform vec2 uRes;
uniform int uSample;
uniform int uSeed;
uniform vec3 uCamPos, uCamTarget;
uniform float uFov, uAperture, uFocus;
uniform float uP[64];
uniform vec3 uFloor;      // linear floor albedo
uniform float uHasFloor;
uniform vec3 uLightPos, uLightU, uLightV, uLightCol;
uniform int uBounces;

layout(location = 0) out vec4 oObject;  // object radiance, coverage
layout(location = 1) out vec4 oFloor;   // light reaching the floor with the objects there
layout(location = 2) out vec4 oEmpty;   // the same light with nothing in the way
layout(location = 3) out vec4 oNormal;  // guides for the denoiser: normal, distance
layout(location = 4) out vec4 oAlbedo;  // surface color, 1 where reflections must stay sharp

const float PI = 3.14159265;
const float FAR = 60.0;

uint gRng;
float rnd() {
  gRng = gRng * 747796405u + 2891336453u;
  uint w = ((gRng >> ((gRng >> 28u) + 4u)) ^ gRng) * 277803737u;
  return float((w >> 22u) ^ w) / 4294967295.0;
}

// ---- material globals ----
vec3 gAlbedo;
float gRough, gMetal, gCoat, gGlass;
vec3 gEmit;
bool gSkipGlass = false;

//SHAPES

//SCENE

vec2 world(vec3 p) {
  vec2 h = vec2(1e5, 1.0);
  for (int i = 0; i < BODIES; i++) h = U(h, body(i, p));
  if (uHasFloor > 0.5 && p.y < h.x) h = vec2(p.y, 0.0);
  return h;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 0.0006;
  return normalize(e.xyy * world(p + e.xyy).x + e.yyx * world(p + e.yyx).x + e.yxy * world(p + e.yxy).x + e.xxx * world(p + e.xxx).x);
}

// Returns material id or -1. `side` is -1 while travelling inside glass.
float march(vec3 ro, vec3 rd, float side, out float t) {
  t = 0.0;
  for (int i = 0; i < 220; i++) {
    vec2 h = world(ro + rd * t);
    float d = h.x * side;
    if (d < 0.0004 + 0.00008 * t) return h.y;
    t += d * 0.92;
    if (t > FAR) return -1.0;
  }
  return world(ro + rd * t).x * side < 0.02 ? world(ro + rd * t).y : -1.0;
}

float visible(vec3 ro, vec3 rd, float maxT) {
  gSkipGlass = true;
  float t = 0.0, v = 1.0;
  for (int i = 0; i < 120; i++) {
    float d = world(ro + rd * t).x;
    if (d < 0.0005) { v = 0.0; break; }
    t += d * 0.95;
    if (t > maxT) break;
  }
  gSkipGlass = false;
  return v;
}

mat3 frame(vec3 n) {
  vec3 a = abs(n.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0);
  vec3 t = normalize(cross(a, n));
  return mat3(t, cross(n, t), n);
}
vec3 cosineDir(vec3 n) {
  float u = rnd(), a = 2.0 * PI * rnd(), r = sqrt(u);
  return normalize(frame(n) * vec3(r * cos(a), r * sin(a), sqrt(max(0.0, 1.0 - u))));
}
vec3 ggxHalf(vec3 n, float rough) {
  float a = rough * rough, u = rnd(), ph = 2.0 * PI * rnd();
  float c = sqrt((1.0 - u) / (1.0 + (a * a - 1.0) * u)), s = sqrt(max(0.0, 1.0 - c * c));
  return normalize(frame(n) * vec3(s * cos(ph), s * sin(ph), c));
}

// The key softbox as seen by a ray (for reflections).
vec3 lightHit(vec3 ro, vec3 rd, float tMax) {
  vec3 n = normalize(cross(uLightU, uLightV));
  float d = dot(rd, n);
  if (d < 1e-4) return vec3(0);
  float t = dot(uLightPos - ro, n) / d;
  if (t < 0.0 || t > tMax) return vec3(0);
  vec3 q = ro + rd * t - uLightPos;
  float a = abs(dot(q, uLightU) / dot(uLightU, uLightU)), b = abs(dot(q, uLightV) / dot(uLightV, uLightV));
  return a < 1.0 && b < 1.0 ? uLightCol : vec3(0);
}

// Direct light from the softbox at a diffuse point. Also returns the unblocked value.
vec3 direct(vec3 p, vec3 n, out vec3 open) {
  vec3 lp = uLightPos + uLightU * (rnd() * 2.0 - 1.0) + uLightV * (rnd() * 2.0 - 1.0);
  vec3 l = lp - p;
  float d2 = dot(l, l), d = sqrt(d2);
  l /= d;
  vec3 cr = cross(uLightU, uLightV);
  float area = 4.0 * length(cr);
  float g = max(dot(n, l), 0.0) * max(dot(l, normalize(cr)), 0.0) * area / d2;
  open = uLightCol * g / PI;
  if (g <= 0.0) return vec3(0);
  return open * visible(p + n * 0.003, l, d - 0.01);
}

vec3 trace(vec3 ro, vec3 rd, bool afterDiffuse, int bounces) {
  vec3 thr = vec3(1), sum = vec3(0);
  bool spec = !afterDiffuse;
  float side = 1.0;
  for (int b = 0; b < bounces; b++) {
    float t;
    float id = march(ro, rd, side, t);
    if (spec && side > 0.0) sum += thr * lightHit(ro, rd, id < 0.0 ? FAR : t);
    if (id < 0.0) { sum += thr * env(rd); break; }
    vec3 p = ro + rd * t, n = normalAt(p);
    if (id < 0.5) { gAlbedo = uFloor; gRough = 1.0; gMetal = 0.0; gCoat = 0.0; gGlass = 0.0; gEmit = vec3(0); }
    else { gEmit = vec3(0); gGlass = 0.0; gMetal = 0.0; gCoat = 1.0; gRough = 0.3; surface(int(id + 0.5), p, n); }
    sum += thr * gEmit;

    if (gGlass > 0.5) {
      vec3 fn = side > 0.0 ? n : -n;
      if (side < 0.0) thr *= exp(-(1.0 - gAlbedo) * t * 1.6);
      vec3 h = gRough > 0.02 ? ggxHalf(fn, gRough) : fn;
      float eta = side > 0.0 ? 1.0 / 1.48 : 1.48;
      float c = clamp(dot(-rd, h), 0.0, 1.0);
      vec3 rf = refract(rd, h, eta);
      float F = 0.037 + 0.963 * pow(1.0 - c, 5.0);
      if (dot(rf, rf) < 0.01 || rnd() < F) { rd = reflect(rd, h); ro = p + fn * 0.004; }
      else { rd = rf; ro = p - fn * 0.004; side = -side; }
      spec = true;
      continue;
    }

    float c = clamp(dot(-rd, n), 0.0, 1.0);
    if (gMetal > 0.5) {
      vec3 h = ggxHalf(n, gRough);
      rd = reflect(rd, h);
      if (dot(rd, n) <= 0.0) break;
      thr *= gAlbedo + (1.0 - gAlbedo) * pow(1.0 - c, 5.0);
      ro = p + n * 0.003;
      spec = true;
      continue;
    }
    float F = gCoat * (0.045 + 0.955 * pow(1.0 - c, 5.0) * (1.0 - 0.6 * gRough));
    float ps = clamp(F, 0.0, 0.95);
    if (ps > 0.0) ps = max(ps, 0.15);
    if (rnd() < ps) {
      vec3 h = ggxHalf(n, gRough);
      rd = reflect(rd, h);
      if (dot(rd, n) <= 0.0) break;
      thr *= F / ps;
      ro = p + n * 0.003;
      spec = true;
      continue;
    }
    thr *= gAlbedo * (1.0 - F) / (1.0 - ps);
    vec3 open;
    sum += thr * direct(p, n, open);
    rd = cosineDir(n);
    ro = p + n * 0.003;
    spec = false;
    if (b > 2) {
      float q = max(thr.x, max(thr.y, thr.z));
      if (rnd() > q) break;
      thr /= q;
    }
  }
  return min(sum, vec3(6.0));
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  gRng = uint(px.x) * 1973u + uint(px.y) * 9277u + uint(uSample) * 26699u + uint(uSeed) * 7919u;
  rnd(); rnd();
  // Tent-filtered pixel sample.
  vec2 j = vec2(rnd() + rnd(), rnd() + rnd()) - 0.5;
  vec2 uv = (vec2(px) + j - 0.5 * uRes) / uRes.y * 2.0 * tan(uFov * 0.5);
  vec3 f = normalize(uCamTarget - uCamPos);
  vec3 up = abs(f.y) > 0.999 ? vec3(0, 0, -1) : vec3(0, 1, 0);
  vec3 r = normalize(cross(f, up)), u = cross(r, f);
  vec3 rd = normalize(f + uv.x * r + uv.y * u), ro = uCamPos;
  float la = 2.0 * PI * rnd(), lr = uAperture * sqrt(rnd());
  vec3 lens = (r * cos(la) + u * sin(la)) * lr;
  vec3 focal = ro + rd * (uFocus / dot(rd, f));
  ro += lens;
  rd = normalize(focal - ro);

  oObject = vec4(0); oFloor = vec4(0); oEmpty = vec4(0); oNormal = vec4(0); oAlbedo = vec4(0);
  float t;
  float id = march(ro, rd, 1.0, t);
  if (id < -0.5) { oFloor = vec4(1); oEmpty = vec4(1); return; }
  if (id > 0.5) {
    vec3 hit = ro + rd * t;
    oNormal = vec4(normalAt(hit), t);
    gEmit = vec3(0); gGlass = 0.0; gMetal = 0.0; gRough = 0.3;
    surface(int(id + 0.5), hit, oNormal.xyz);
    bool mirror = gGlass > 0.5 || (gMetal > 0.5 && gRough < 0.1);
    oAlbedo = vec4(mirror ? vec3(1) : gAlbedo, mirror ? 1.0 : 0.0);
    oObject = vec4(trace(ro, rd, true, uBounces), 1.0);
    return;
  }

  // Floor: store light with and without the objects; their ratio is the shadow the page receives.
  vec3 p = ro + rd * t, n = vec3(0, 1, 0), open;
  vec3 lit = direct(p, n, open);
  vec3 bd = cosineDir(n);
  oFloor = vec4(lit + min(trace(p + n * 0.003, bd, true, 3), vec3(1.5)), 1.0);
  oEmpty = vec4(open + min(env(bd), vec3(1.5)), 1.0);
}
