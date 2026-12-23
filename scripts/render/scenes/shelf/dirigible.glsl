// An airship on a stand. The gondola rests on the plate of the stand.
const int BODIES = 2;
const vec3 AT = vec3(0, 1.68, 0);
float hull(vec3 q) {
  const float D = 1.5725, R = 2.0725, B = 1.35;
  vec2 v = vec2(length(q.yz), abs(q.x));
  return ((v.y - B) * D > v.x * B ? length(v - vec2(0, B)) : length(v + vec2(D, 0)) - R) - 0.07;
}
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 1) {
    float d = min(disc(p - vec3(0, 0.08, 0), 0.6, 0.08, 0.03), max(length(p.xz) - 0.05, abs(p.y - 0.45) - 0.37));
    return vec2(min(d, disc(p - vec3(0, 0.84, 0), 0.2, 0.03, 0.0)), BRASS);
  }
  vec3 q = p - AT;
  float h = hull(q);
  float gondola = max(box(q - vec3(0, -0.61, 0), vec3(0.42, 0.2, 0.15), 0.03), -h);
  vec3 f = q - vec3(1.12, 0, 0);
  float span = max(abs(f.y), abs(f.z)), thin = min(abs(f.y), abs(f.z));
  float fin = extrude(tri(vec2(f.x, span), vec2(-0.45, 0.1), vec2(0.36, 0.1), vec2(0.36, 0.62)), thin, 0.025, 0.01);
  vec2 v = U(vec2(h, PINK), vec2(max(fin, -h), OXBLOOD));
  return U(v, vec2(gondola, YELLOW));
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  vec3 q = turned(p) - AT;
  if (id == PINK) {
    float k = floor(atan(q.y, q.z) / 0.5235988 + 0.5);
    lacquer(mod(k, 2.0) < 0.5 ? PINK : CREAM);
    if (abs(q.x) > 1.22) lacquer(OXBLOOD);
  }
  if (id == YELLOW && abs(q.z) > 0.14 && abs(q.y + 0.62) < 0.07 && abs(mod(q.x + 0.42, 0.21) - 0.105) < 0.07) lacquer(BLACK);
  if (id == BRASS && turned(p).y < 0.17) lacquer(OXBLOOD);
}
