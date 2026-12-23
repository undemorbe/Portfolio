// A barber's pole; its stripes climb as it turns.
const int BODIES = 4;
vec2 body(int i, vec3 p) {
  float r = length(p.xz);
  if (i == 0) {
    float d = min(disc(p - vec3(0, 0.1, 0), 0.62, 0.1, 0.03), disc(p - vec3(0, 0.28, 0), 0.46, 0.09, 0.03));
    return vec2(d, p.y < 0.195 ? BLACK : STEEL);
  }
  if (i == 1) return vec2(max(r - 0.32, abs(p.y - 1.12) - 0.75), WHITE);
  if (i == 2) return vec2(min(disc(p - vec3(0, 1.96, 0), 0.46, 0.09, 0.03), disc(p - vec3(0, 2.08, 0), 0.3, 0.05, 0.02)), STEEL);
  return vec2(length(p - vec3(0, 2.13 + 0.22, 0)) - 0.22, BRASS);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  if (id != WHITE) return;
  float s = fract((atan(p.x, p.z) + uP[0]) / 6.2831853 + p.y * 1.05);
  lacquer(s < 0.28 ? TOMATO : s > 0.5 && s < 0.78 ? COBALT : WHITE);
  gRough = 0.06;
}
