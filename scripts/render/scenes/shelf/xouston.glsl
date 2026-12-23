// Tower of Hanoi, a few moves in.
const int BODIES = 5;
float ring(vec3 p, float x, float y, float R) {
  p -= vec3(x, y, 0);
  return max(disc(p, R, 0.13, 0.05), 0.085 - length(p.xz));
}
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    float d = box(p - vec3(0, 0.12, 0), vec3(1.55, 0.12, 0.6), 0.04);
    for (int k = -1; k <= 1; k++) d = min(d, capsule(p, vec3(float(k) * 1.02, 0.2, 0), vec3(float(k) * 1.02, 1.55, 0), 0.08));
    return vec2(d, WOOD);
  }
  if (i == 1) return vec2(ring(p, -1.02, 0.37, 0.5), COBALT);
  if (i == 2) return vec2(ring(p, -1.02, 0.63, 0.42), PINK);
  if (i == 3) return vec2(ring(p, 0.0, 0.37, 0.34), YELLOW);
  return vec2(ring(p, 1.02, 0.37, 0.26), TOMATO);
}
void surface(int id, vec3 p, vec3 n) { lacquer(id); }
