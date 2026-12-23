// A hanging mobile. Every arm hangs from the point where its two sides weigh the same (see hangMobile).
// uP: 0..14 arms (pivot x, y, z, turn, left length) x3, 15..17 arm lengths,
//     18..33 plates (top x, y, z, turn) x4, 34 string length above arm 1
const int BODIES = 14;
const float ROD = 0.04, LINE = 0.013, KNOT = 0.085;

float line(vec3 p, vec3 top, float len) {      // a string hanging straight down from `top`
  vec3 q = p - top;
  return max(length(q.xz) - LINE, abs(q.y + 0.5 * len) - 0.5 * len);
}
vec3 plateTop(int i) { return vec3(uP[18 + i * 4], uP[19 + i * 4], uP[20 + i * 4]); }

vec2 arm(int i, vec3 p) {
  vec3 q = p - vec3(uP[i * 5], uP[i * 5 + 1], uP[i * 5 + 2]);
  q.xz = rot(uP[i * 5 + 3]) * q.xz;
  float l = uP[i * 5 + 4], r = uP[15 + i] - l;
  float d = capsule(q, vec3(-l, 0, 0), vec3(r, 0, 0), ROD);
  d = min(d, min(length(q) - KNOT, min(length(q - vec3(-l, 0, 0)) - KNOT, length(q - vec3(r, 0, 0)) - KNOT)));
  return vec2(d, 7.0);
}
vec2 plate(int i, vec3 p) {
  vec3 q = p - plateTop(i);
  q.xz = rot(uP[21 + i * 4]) * q.xz;
  float h = 0.045;
  if (i == 0) return vec2(extrude(length(q.xy + vec2(0, 1.2)) - 1.2, q.z, h, 0.01), 2.0);                         // disc
  if (i == 1) return vec2(extrude(max(length(q.xy + vec2(0, 1.0)) - 1.0, -q.y - 1.0), q.z, h, 0.01), 1.0);        // half disc
  if (i == 2) return vec2(extrude(length(q.xy + vec2(0, 0.5)) - 0.5, q.z, h, 0.01), 5.0);                         // small disc
  return vec2(extrude(box2(q.xy + vec2(0, 0.95), vec2(0.3, 0.95)), q.z, h, 0.01), 6.0);                           // strip
}
// 0 holds arm 1; 1, 3, 5, 6 hold plates; 2, 4 hold the next arm.
vec2 cord(int i, vec3 p) {
  vec3 end; float top;
  if (i == 0) { end = vec3(uP[0], uP[1] + KNOT, uP[2]); top = end.y + uP[34]; }
  else if (i == 2) { end = vec3(uP[5], uP[6] + KNOT, uP[7]); top = uP[1] - KNOT; }
  else if (i == 4) { end = vec3(uP[10], uP[11] + KNOT, uP[12]); top = uP[6] - KNOT; }
  else { int k = i == 1 ? 0 : i == 3 ? 1 : i - 3; end = plateTop(k); top = uP[(k < 2 ? k : 2) * 5 + 1] - KNOT; }
  return vec2(line(p, vec3(end.x, top, end.z), top - end.y), 9.0);
}
vec2 body(int i, vec3 p) {
  if (i < 7) return cord(i, p);
  if (i < 10) return arm(i - 7, p);
  return plate(i - 10, p);
}
void surface(int id, vec3 p, vec3 n) {
  gCoat = 0.6;
  if (id == 1) { gAlbedo = vec3(0.86, 0.86, 0.85); gRough = 0.4; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.22; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.14; }
  else if (id == 6) { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.3; gMetal = 1.0; }
  else if (id == 7) { gAlbedo = vec3(0.86, 0.86, 0.85); gRough = 0.4; }
  else { gAlbedo = vec3(0.7); gRough = 0.5; gCoat = 0.0; }
}
