// A gallery of seven cells, open on both sides, on a slab.
const int BODIES = 2;
const float R = 0.4;
vec2 cell(int k) {
  if (k == 0) return vec2(0);
  if (k < 3) return vec2(0, k == 1 ? 2.0 * R : -2.0 * R);
  return vec2(k < 5 ? 1.7320508 * R : -1.7320508 * R, (k & 1) == 0 ? R : -R);
}
vec3 local(vec3 p) { return turned(p) - vec3(0, 0.16 + 3.0 * R, 0); }
vec2 body(int i, vec3 p) {
  if (i == 0) return vec2(box(turned(p) - vec3(0, 0.08, 0), vec3(0.75, 0.08, 0.5), 0.03), OXBLOOD);
  vec3 q = local(p);
  float all = 1e5, hollow = 1e5;
  for (int k = 0; k < 7; k++) {
    vec2 w = q.xy - cell(k);
    all = min(all, hex(w, R));
    hollow = min(hollow, hex(w, R - 0.055));
  }
  float d = extrude(all, q.z, 0.34, 0.0);
  return vec2(max(d, -max(hollow, 0.1 - abs(q.z))), YELLOW);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  vec3 q = local(p);
  if (id != YELLOW || abs(q.z) > 0.12) return;
  for (int k = 0; k < 7; k++) if (hex(q.xy - cell(k), R - 0.05) < 0.0) {
    vec2 w = q.xy - cell(k);
    int c = k == 0 ? TOMATO : k == 1 ? COBALT : k == 2 ? MINT : k == 3 ? PINK : k == 4 ? CREAM : k == 5 ? COBALT : PINK;
    lacquer(c);
    // A small landscape in every cell: a sun and a hill.
    if (length(w - vec2(0.12, 0.1)) < 0.08) lacquer(c == CREAM ? TOMATO : CREAM);
    if (w.y < -0.12 + 0.09 * sin(w.x * 9.0 + float(k))) lacquer(BLACK);
  }
}
