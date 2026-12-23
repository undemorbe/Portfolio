// Edge-avoiding à-trous filter. Light is divided by the surface color first, so textures and
// edges stay sharp while the grain of a short render goes away.
precision highp float;
uniform sampler2D tObject, tFloor, tEmpty, tNormal, tAlbedo; // raw sums, used by the first pass
uniform sampler2D tLight, tShadow;                           // previous pass
uniform int uStep;      // 0 prepares the raw sums, then 1, 2, 4, 8
uniform float uSigma, uSamples;
layout(location = 0) out vec4 oLight;   // compressed light / albedo, coverage
layout(location = 1) out vec4 oShadow;  // light on the floor relative to an empty floor, floor share

const float GRAIN = 3.0;
const float K[3] = float[3](0.375, 0.25, 0.0625);

vec4 mean(sampler2D t, ivec2 p, float n) { vec4 v = texelFetch(t, p, 0); return n > 0.0 ? v / n : vec4(0); }

// 1 when pixel q shows the same material facing the same way as (al, nz, cov), 0 when it does not.
float same(ivec2 q, float m, vec4 al, vec4 nz, float cov) {
  vec4 a1 = mean(tAlbedo, q, m), n1 = mean(tNormal, q, m);
  vec3 da = a1.rgb - al.rgb;
  float w = exp(-dot(da, da) * 60.0 - pow(m / uSamples - cov, 2.0) * 20.0);
  w *= pow(clamp(dot(nz.xyz, n1.xyz) / max(length(nz.xyz) * length(n1.xyz), 1e-4), 0.0, 1.0), 48.0);
  return w * exp(-abs(nz.w - n1.w) / (0.05 * float(uStep) + 0.05));
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  ivec2 size = textureSize(tObject, 0);
  float n = texelFetch(tObject, px, 0).a, cov = n / uSamples;
  vec4 al = mean(tAlbedo, px, n), nz = mean(tNormal, px, n);
  if (uStep == 0) {
    vec3 c = mean(tObject, px, n).rgb / max(al.rgb, 0.15);
    vec4 f = texelFetch(tFloor, px, 0), e = texelFetch(tEmpty, px, 0);
    oLight = vec4(c / (1.0 + c), cov);
    oShadow = f.a > 0.0 ? vec4(clamp(f.rgb / max(e.rgb, 1e-4), 0.0, 1.6), f.a / uSamples) : vec4(1, 1, 1, 0);
    return;
  }
  vec4 L0 = texelFetch(tLight, px, 0), S0 = texelFetch(tShadow, px, 0);
  vec3 L = vec3(0), S = vec3(0);
  float wl = 0.0, ws = 0.0;
  // Where neighbors on the same surface disagree, it is grain (glossy reflections keep a lot of it):
  // compare with their mean instead of the pixel itself and accept a wider range.
  vec3 m1 = L0.rgb; float m2 = dot(L0.rgb, L0.rgb), wm = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = clamp(px + ivec2(x, y), ivec2(0), size - 1);
    vec4 L1 = texelFetch(tLight, q, 0);
    if (n == 0.0 || L1.a == 0.0 || q == px) continue;
    float w = same(q, texelFetch(tObject, q, 0).a, al, nz, cov);
    m1 += L1.rgb * w; m2 += dot(L1.rgb, L1.rgb) * w; wm += w;
  }
  m1 /= wm;
  float sharp = mix(uSigma, uSigma * 0.3, al.a);
  float range = sharp * sharp + GRAIN * max(m2 / wm - dot(m1, m1), 0.0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    ivec2 q = px + ivec2(x, y) * uStep;
    if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, size))) continue;
    float k = K[abs(x)] * K[abs(y)];
    vec4 L1 = texelFetch(tLight, q, 0), S1 = texelFetch(tShadow, q, 0);
    if (n > 0.0 && L1.a > 0.0) {
      float m = texelFetch(tObject, q, 0).a;
      vec3 dc = L1.rgb - m1;
      float w = k * exp(-dot(dc, dc) / range) * same(q, m, al, nz, cov);
      L += L1.rgb * w; wl += w;
    }
    vec3 ds = S1.rgb - S0.rgb;
    float w = k * S1.a * exp(-dot(ds, ds) / (uSigma * uSigma));
    S += S1.rgb * w; ws += w;
  }
  oLight = vec4(wl > 0.0 ? L / wl : L0.rgb, cov);
  oShadow = vec4(ws > 0.0 ? S / ws : S0.rgb, S0.a);
}
