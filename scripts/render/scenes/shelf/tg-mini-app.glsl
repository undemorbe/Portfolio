// A paper plane touching the tip of its stand with the edge of its keel.
const int BODIES = 2;
const vec3 TIP = vec3(0, 0.95, 0);

vec3 fold(vec3 p) {                       // into the plane: nose along x, up along y
  p -= TIP;
  p.xy = rot(0.14) * p.xy;
  return p + vec3(-0.0388, -0.3695, 0);   // centre of the tip, 0.05 away from the edge of the keel
}
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    float d = disc(p - vec3(0, 0.09, 0), 0.6, 0.09, 0.03);
    return vec2(min(d, capsule(p, vec3(0, 0.1, 0), TIP, 0.05)), OXBLOOD);
  }
  vec3 q = fold(p);
  float side = abs(q.z);
  float keel = extrude(tri(q.xy, vec2(1.35, 0), vec2(-1.05, 0), vec2(-1.05, -0.55)), q.z, 0.02, 0.0);
  float wing = extrude(tri(vec2(q.x, side), vec2(1.35, 0), vec2(-1.05, 0), vec2(-1.05, 1.0)), (q.y - 0.2 * side) * 0.98, 0.018, 0.006);
  return vec2(min(keel, wing) * 0.95, TOMATO);
}
void surface(int id, vec3 p, vec3 n) { lacquer(id); }
