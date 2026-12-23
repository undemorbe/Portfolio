// A speech bubble with three dots: somebody is typing.
const int BODIES = 1;
vec2 body(int i, vec3 p) {
  p = turned(p);
  float d2 = box2(p.xy - vec2(0.05, 0.95), vec2(0.9, 0.5)) - 0.45;
  d2 = min(d2, tri(p.xy, vec2(-1.62, 0.0), vec2(-0.3, 0.0), vec2(-1.15, 0.85)));
  vec2 h = vec2(extrude(d2, p.z, 0.32, 0.09), YELLOW);
  for (int k = -1; k <= 1; k++) {
    vec3 q = p - vec3(0.05 + float(k) * 0.55, 0.98 + (k == 0 ? 0.1 : 0.0), 0);
    q.z = abs(q.z) - 0.3;
    h = U(h, vec2(length(q) - 0.17, BLACK));
  }
  return h;
}
void surface(int id, vec3 p, vec3 n) { lacquer(id); }
