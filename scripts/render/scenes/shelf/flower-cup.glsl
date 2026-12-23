// A kraft cup with a sprout in it.
const int BODIES = 3;
const float SLOPE = 0.17;
float cone(vec3 p, float R) { return (length(p.xz) - R - SLOPE * p.y) * 0.985; }
float stem(vec3 p) {
  float d = capsule(p, vec3(0, 0.95, 0), vec3(0.02, 1.7, 0.02), 0.05);
  return min(d, capsule(p, vec3(0.02, 1.7, 0.02), vec3(-0.03, 2.05, 0), 0.05));
}
float leaf(vec3 p, float side, float tilt, float len) {   // a pointed blade, slightly bent up
  p.xy = rot(tilt) * p.xy;
  p.x = p.x * side - len;
  p.y -= 0.12 * (p.x * p.x - len * len);
  float R = 1.4 * len, D = R - 0.42 * len, b = len;
  vec2 q = abs(vec2(p.z, p.x));
  float d2 = (q.y - b) * D > q.x * b ? length(q - vec2(0, b)) : length(q + vec2(D, 0)) - R;
  return extrude(d2, p.y, 0.022, 0.01) * 0.85;
}
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    float d = max(cone(p, 0.6), max(-p.y, p.y - 1.35));
    d = max(d, -max(cone(p, 0.55), 0.06 - p.y));
    float R = 0.6 + SLOPE * 1.35;
    return vec2(min(d, length(vec2(length(p.xz) - R + 0.02, p.y - 1.35)) - 0.045), KRAFT);
  }
  float s = stem(p);
  if (i == 1) return vec2(max(max(cone(p, 0.55), max(0.06 - p.y, p.y - 1.18 - 0.02 * sin(p.x * 9.0) * sin(p.z * 8.0))), -s), COFFEE);
  float leaves = min(leaf(p - vec3(-0.03, 2.02, 0), 1.0, 0.45, 0.42), leaf(p - vec3(-0.03, 2.02, 0), -1.0, -0.6, 0.36));
  return vec2(min(s, leaves), LEAF);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  vec3 q = turned(p);
  if (id == COFFEE) { gRough = 0.8; gCoat = 0.1; gAlbedo = vec3(0.06, 0.024, 0.01) * (0.7 + 0.6 * fract(sin(dot(floor(q.xz * 26.0), vec2(12.9, 78.2))) * 4375.5)); }
  if (id == KRAFT && cone(q, 0.6) > -0.01 && abs(q.y - 0.68) < 0.34) {
    lacquer(PINK);
    float a = atan(q.x, q.z), k = floor(a / 1.0472);
    vec2 w = vec2((a - (k + 0.5) * 1.0472) * 0.72, q.y - 0.68);
    float m = atan(w.y, w.x);
    if (length(w) < 0.13 + 0.05 * cos(m * 5.0)) lacquer(length(w) < 0.06 ? YELLOW : CREAM);
    gCoat = 0.35; gRough = 0.4;
  }
}
