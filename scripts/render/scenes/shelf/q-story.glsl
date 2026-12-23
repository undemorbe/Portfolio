// A globe held at its poles.
const int BODIES = 2;
const vec3 AT = vec3(0, 1.42, 0);
vec3 axis(vec3 p) { p -= AT; p.xy = rot(-0.41) * p.xy; return p; }   // y runs from pole to pole

vec2 body(int i, vec3 p) {
  p = turned(p);
  vec3 q = axis(p);
  if (i == 0) return vec2(length(q) - 0.85, COBALT);
  float arc = max(length(vec2(length(q.xy) - 1.0, q.z)) - 0.045, min(q.x - 0.06, max(q.y, p.x - 0.04)));   // half a ring, a bit longer below: down to the stem
  float poles = max(length(q.xz) - 0.035, abs(abs(q.y) - 0.925) - 0.075);          // from the ring to the globe
  poles = max(poles, 0.85 - length(q));
  float stem = capsule(p, vec3(0, 0.1, 0), vec3(0, 0.4, 0), 0.06);
  float foot = disc(p - vec3(0, 0.07, 0), 0.6, 0.07, 0.03);
  return U(vec2(min(min(arc, poles), stem), BRASS), vec2(foot, OXBLOOD));
}
float land(vec3 d) {
  float v = sin(d.x * 3.1 + 1.0) * sin(d.y * 2.7 - 0.6) + sin(d.z * 3.7 + d.x * 2.0) * 0.8 + sin(d.y * 5.0 + d.z * 4.0) * 0.4;
  return v + 0.22 * sin(d.x * 11.0) * sin(d.y * 13.0 + 1.0) * sin(d.z * 12.0);
}
void surface(int id, vec3 p, vec3 n) {
  if (id != COBALT) { lacquer(id); return; }
  vec3 d = normalize(axis(turned(p)));
  d.xz = rot(uP[1]) * d.xz;
  lacquer(land(d) > 0.5 ? (abs(d.y) > 0.88 ? WHITE : YELLOW) : abs(d.y) > 0.93 ? WHITE : COBALT);
  vec3 place = normalize(vec3(0.3, 0.55, 0.78));
  if (dot(d, place) > 0.992) lacquer(TOMATO);
}
