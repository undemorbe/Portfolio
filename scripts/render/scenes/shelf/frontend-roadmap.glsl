// A metro car. The wheelsets stand on the shelf, the car rests on their axles.
const int BODIES = 3;
vec2 body(int i, vec3 p) {
  p = turned(p);
  if (i == 0) {
    vec3 q = p - vec3(0, 1.14, 0);
    float d2 = box2(q.zy - vec2(0, -0.1), vec2(0.36, 0.4)) - 0.2;
    float d = extrude(d2, q.x, 1.42, 0.07);
    for (int k = -1; k <= 1; k += 2) d = min(d, box(p - vec3(float(k) * 0.85, 0.38, 0), vec3(0.3, 0.1, 0.22), 0.0));
    return vec2(d, COBALT);
  }
  vec3 q = p - vec3(i == 1 ? -0.85 : 0.85, 0.22, 0);
  float axle = max(length(q.xy) - 0.06, abs(q.z) - 0.4);
  float wheels = extrude(length(q.xy) - 0.22, abs(q.z) - 0.36, 0.07, 0.015);
  return vec2(min(axle, wheels), length(q.xy) < 0.12 && abs(q.z) > 0.42 ? YELLOW : BLACK);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  if (id != COBALT) return;
  vec3 q = turned(p) - vec3(0, 1.14, 0);
  if (q.y < -0.14 && q.y > -0.3) lacquer(YELLOW);
  if (abs(q.z) > 0.5 && q.y < 0.32) {
    float x = abs(q.x);
    bool door = abs(x - 0.52) < 0.19;
    if (door && q.y > -0.6) { lacquer(CREAM); if (abs(x - 0.52) < 0.012) lacquer(BLACK); }
    if (q.y > 0.0 && (door ? abs(abs(x - 0.52) - 0.095) < 0.06 : box2(vec2(x, 0), vec2(0.26, 1)) < 0.0 || (x > 0.8 && x < 1.24))) lacquer(BLACK);
  }
  if (abs(q.x) > 1.38) {
    if (box2(q.zy - vec2(0, 0.14), vec2(0.34, 0.16)) < 0.03) lacquer(BLACK);
    if (length(vec2(abs(q.z) - 0.36, q.y + 0.4)) < 0.08) { lacquer(WHITE); }
  }
}
