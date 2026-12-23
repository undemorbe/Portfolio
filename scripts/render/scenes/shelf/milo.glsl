// An open tin of paint with a brush lying across its rim.
const int BODIES = 3;
vec3 across(vec3 p) { p.xz = rot(0.5) * p.xz; return p; }

vec2 body(int i, vec3 p) {
  p = turned(p);
  float r = length(p.xz);
  if (i == 0) {
    float d = max(r - 0.85, abs(p.y - 0.75) - 0.75);
    d = max(d, -max(r - 0.8, 0.06 - p.y));
    d = min(d, length(vec2(r - 0.845, p.y - 1.5)) - 0.04);
    d = min(d, length(vec2(r - 0.845, p.y - 0.04)) - 0.04);
    return vec2(d, PINK);
  }
  if (i == 1) return vec2(max(r - 0.8, abs(p.y - 0.68) - 0.62), COBALT);
  vec3 q = across(p) - vec3(0, 1.54, 0);  // every part of the brush is flat below, so it lies on the rim
  float handle = box(q - vec3(0.62, 0.05, 0), vec3(0.72, 0.05, 0.1 - 0.03 * smoothstep(0.0, 1.0, q.x)), 0.02);
  float ferrule = box(q - vec3(-0.25, 0.07, 0), vec3(0.17, 0.07, 0.2), 0.01);
  float hair = box(q - vec3(-0.7, 0.06, 0), vec3(0.3, 0.06, 0.19), 0.02);
  vec2 h = U(vec2(handle, YELLOW), vec2(ferrule, STEEL));
  return U(h, vec2(hair, q.x < -0.72 ? COBALT : CREAM));
}
void surface(int id, vec3 p, vec3 n) {
  p = turned(p);
  // The label: a paper band with a big M on it.
  if (id == PINK && abs(p.y - 0.75) < 0.46 && length(p.xz) > 0.83) {
    vec2 q = vec2(atan(p.x, p.z) * 0.85, p.y - 0.75);
    q.x = mod(q.x + 0.89, 1.7802) - 0.89;
    float x = abs(q.x);
    bool m = abs(q.y) < 0.28 && (abs(x - 0.3) < 0.07 || (x < 0.3 && abs(q.y - (x - 0.3) * 1.35 - 0.2) < 0.115));
    lacquer(m ? OXBLOOD : CREAM);
    gCoat = 0.3; gRough = 0.5;
    return;
  }
  lacquer(id);
}
