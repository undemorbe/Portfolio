// Turns the accumulated light into display color. Floor pixels become the exact page color times
// the shadow ratio, so a render sits on the page without a visible edge.
precision highp float;
uniform sampler2D tLight, tShadow, tAlbedo; // denoised light, denoised shadow, summed surface color
uniform vec3 uPage;        // page color, sRGB 0..1
uniform float uSamples, uExposure;
uniform bool uAlpha;
out vec4 o;

vec3 toSrgb(vec3 c) { return mix(12.92 * c, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
// Linear up to .7, then a soft shoulder: keeps the poster colors saturated.
vec3 shoulder(vec3 c) { vec3 x = max(c - 0.7, 0.0); return min(c, 0.7) + 0.3 * (1.0 - exp(-x / 0.3)); }

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 li = texelFetch(tLight, px, 0), al = texelFetch(tAlbedo, px, 0);
  float cov = li.a;
  vec3 c0 = min(li.rgb, 0.995);
  vec3 lit = c0 / (1.0 - c0) * max(al.rgb / max(cov * uSamples, 1.0), 0.15);
  vec3 obj = cov > 0.0 ? toSrgb(shoulder(lit * uExposure)) : vec3(0);
  vec3 ratio = texelFetch(tShadow, px, 0).rgb;
  // Fade the last few percent so the page color is exact away from the objects.
  ratio = mix(ratio, vec3(1), smoothstep(0.9, 0.985, min(ratio.r, min(ratio.g, ratio.b))) * step(max(ratio.r, max(ratio.g, ratio.b)), 1.05));
  vec3 page = uPage * pow(ratio, vec3(1.0 / 2.2));
  if (!uAlpha) { o = vec4(mix(page, obj, cov), 1.0); return; }
  page = clamp(page, 0.0, 1.0);
  vec3 need = mix((uPage - page) / max(uPage, 1e-3), (page - uPage) / max(1.0 - uPage, 1e-3), step(uPage, page));
  float a = clamp(max(need.r, max(need.g, need.b)), 0.0, 1.0);
  vec3 c = a > 0.002 ? clamp((page - (1.0 - a) * uPage) / a, 0.0, 1.0) : vec3(0);
  float A = cov + (1.0 - cov) * a;
  o = vec4(A > 0.0 ? (obj * cov + c * a * (1.0 - cov)) / A : vec3(0), A);
}
