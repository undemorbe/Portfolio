// Five boards at one slope and five balls running down them.
// uP: 0..14 balls (x, y, spin) x5, 15..34 boards (centre x, y, half length, half thickness) x5, 35 ball radius
const int BODIES = 17;
const float C = 0.9781476, S = 0.2079117; // 12 degrees

vec2 local(vec2 p, int i) {               // side view of a board: along it, across it
  vec2 d = p - vec2(uP[15 + i * 4], uP[16 + i * 4]);
  return vec2(d.x * C + d.y * S, -d.x * S + d.y * C);
}
float under(vec3 p, int i) { return local(p.xy, i).y + uP[18 + i * 4]; } // plane of a board's lower side
float deep(int i) { return i == 0 ? 0.95 : i == 1 ? 0.8 : i == 2 ? 1.15 : i == 3 ? 0.8 : 1.0; }

vec2 ball(int i, vec3 p) {
  vec3 q = p - vec3(uP[i * 3], uP[i * 3 + 1], 0);
  float a = uP[i * 3 + 2];
  q.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xy;
  bool band = abs(q.x) < uP[35] * 0.24;
  return vec2(length(q) - uP[35], i == 0 ? (band ? 1.0 : 5.0) : (band ? 2.0 : 1.0));
}
vec2 board(int i, vec3 p) {
  vec2 q = local(p.xy, i);
  float d = box(vec3(q, p.z), vec3(uP[17 + i * 4], uP[18 + i * 4], deep(i)), 0.012);
  return vec2(d, i == 0 ? 2.0 : i == 1 ? 3.0 : i == 2 ? 7.0 : i == 3 ? 2.0 : 6.0);
}
// What the boards rest on: cut to the slope on top, flat on the floor below.
vec2 prop(int i, vec3 p) {
  float d, m = 1.0;
  int b = i < 2 ? 0 : i - 1;
  if (i < 2) { d = length(p.xz - vec2(i == 0 ? 8.5 : 10.9, 0)) - 0.17; m = 2.0; }
  else if (i == 2) d = box2(p.xz - vec2(5.35, 0), vec2(0.42, 0.62));
  else if (i == 3) d = length(p.xz - vec2(1.75, 0)) - 0.66;
  else if (i == 4) {
    d = box2(p.xz - vec2(-2.05, 0), vec2(0.98, 0.6));
    d = max(d, 0.52 - length(vec2(p.x + 2.05, max(p.y - 0.62, 0.0))));
  }
  else { d = box2(p.xz - vec2(-5.3, 0), vec2(0.5, 0.75)); }
  return vec2(max(max(d, under(p, b)), -p.y), m);
}
vec2 body(int i, vec3 p) {
  if (i < 5) return ball(i, p);
  if (i < 10) return board(i - 5, p);
  if (i < 16) return prop(i - 10, p);
  // A half disc standing on its flat side.
  float d = max(length(p.xy - vec2(-0.6, 0)) - 3.1, -p.y);
  return vec2(extrude(d, p.z + 3.4, 0.22, 0.01), 3.0);
}
void surface(int id, vec3 p, vec3 n) {
  gCoat = id == 1 ? 0.35 : 0.6;
  if (id == 1) { gAlbedo = vec3(0.86, 0.86, 0.85); gRough = 0.4; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.22; }
  else if (id == 3) { gAlbedo = vec3(0.012, 0.022, 0.93); gRough = 0.2; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.14; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.15, 0.075); gRough = 0.25; }
  else { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.25; gMetal = 1.0; }
}
