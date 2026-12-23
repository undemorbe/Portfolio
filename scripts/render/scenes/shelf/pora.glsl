// What was on the list: milk and an apple.
const int BODIES = 2;
const vec3 APPLE = vec3(0.98, 0.3, 0.42);
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    vec3 q = p - vec3(-0.35, 0, -0.1);
    float d = box(q - vec3(0, 0.72, 0), vec3(0.55, 0.72, 0.55), 0.02);
    float roof = extrude(tri(q.zy, vec2(-0.55, 1.42), vec2(0.55, 1.42), vec2(0, 1.98)), q.x, 0.55, 0.012);
    float fin = box(q - vec3(0, 2.03, 0), vec3(0.55, 0.13, 0.03), 0.01);
    return vec2(min(d, min(roof, fin)), CREAM);
  }
  vec3 q = p - APPLE;
  float r = length(q.xz);
  float d = length(vec2(r - 0.12, q.y)) - 0.3;
  vec2 a = vec2(r < 0.12 ? min(d, 0.0) + max(0.0, abs(q.y) - sqrt(max(0.0, 0.09 - (r - 0.12) * (r - 0.12)))) : d, TOMATO);
  return U(a, vec2(capsule(q, vec3(0, 0.22, 0), vec3(0.06, 0.48, 0.02), 0.022), OXBLOOD));
}
void surface(int id, vec3 p, vec3 n) {
  if (id != CREAM) { lacquer(id); return; }
  vec3 q = turned(p) - vec3(-0.35, 0, -0.1);
  float along = abs(q.x) > 0.54 ? q.z : q.x;
  float wave = 0.62 + 0.1 * sin(along * 5.7120);
  lacquer(q.y < wave ? COBALT : q.y > 1.43 && q.y < 1.9 ? COBALT : WHITE);
  // The drop on the front and the back.
  vec2 w = vec2(along, q.y - 1.0);
  if (abs(q.z) > 0.54 && (length(w) < 0.17 || tri(w, vec2(-0.155, 0.07), vec2(0.155, 0.07), vec2(0, 0.36)) < 0.0)) lacquer(COBALT);
  gRough = 0.3;
}
