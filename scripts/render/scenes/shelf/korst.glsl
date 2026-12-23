// A mallet standing on its head, a hex nut and a washer beside it.
const int BODIES = 4;
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    vec3 q = p - vec3(-0.15, 0.38, 0);
    float d = box(q, vec3(0.8, 0.38, 0.38), 0.05);
    return vec2(d, abs(q.x) > 0.62 ? STEEL : COBALT);
  }
  if (i == 1) {
    float r = 0.115 + 0.03 * smoothstep(1.5, 2.3, p.y);
    vec3 q = p - vec3(-0.15, 1.63, 0);
    return vec2(disc(q, r, 0.87, 0.03) * 0.95, p.y > 1.55 && p.y < 2.36 ? YELLOW : WOOD);
  }
  vec3 q = p - vec3(1.08, i == 2 ? 0.05 : 0.23, 0.5);
  if (i == 2) return vec2(max(disc(q, 0.42, 0.05, 0.015), 0.15 - length(q.xz)), BRASS);
  return vec2(max(extrude(hex(q.xz, 0.28), q.y, 0.13, 0.02), 0.15 - length(q.xz)), STEEL);
}
void surface(int id, vec3 p, vec3 n) { lacquer(id); }
