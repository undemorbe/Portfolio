// A framed picture leaning back on its strut.
const int BODIES = 2;
const float LEAN = 0.2, T = 0.12;
// (x, up along the frame, out of the picture); the lower back edge is what stands on the shelf.
vec3 leaned(vec3 p) {
  p -= vec3(0, T * sin(LEAN), 0.35);
  float c = cos(LEAN), s = sin(LEAN);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
vec2 body(int i, vec3 p) {
  p = turned(p);
  vec3 q = leaned(p);
  if (i == 0) {
    float d = box(q - vec3(0, 0.95, -0.5 * T), vec3(1.35, 0.95, 0.5 * T), 0.0);
    float inner = box2(q.xy - vec2(0, 0.95), vec2(1.21, 0.81));
    d = max(d, -max(inner, -0.045 - q.z));
    return vec2(d, inner < 0.0 && q.z > -0.06 ? CREAM : OXBLOOD);
  }
  float c = cos(LEAN), s = sin(LEAN);
  vec2 o = vec2(0.35, T * s);                    // z, y of the lower front edge
  vec2 low = o + vec2(-T * c, -T * s), high = low + 1.3 * vec2(-s, c);
  return vec2(extrude(tri(p.zy, low, high, vec2(-0.95, 0)), p.x, 0.05, 0.0), WOOD);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  if (id != CREAM) return;
  vec2 q = leaned(turned(p)).xy - vec2(0, 0.95);
  vec3 c = mix(vec3(0.95, 0.36, 0.07), vec3(0.75, 0.08, 0.2), smoothstep(-0.3, 0.8, q.y));
  if (length(q - vec2(0.42, 0.14)) < 0.27) c = vec3(1.0, 0.75, 0.2);
  if (q.y < 0.02 + 0.2 * sin(q.x * 2.3 + 0.7)) c = vec3(0.42, 0.03, 0.16);
  if (q.y < -0.2 + 0.17 * sin(q.x * 3.1 + 2.6)) c = vec3(0.16, 0.012, 0.11);
  if (q.y < -0.48 + 0.12 * sin(q.x * 2.7 + 5.0)) c = vec3(0.035, 0.006, 0.05);
  gAlbedo = c;
  gRough = 0.1;
}
