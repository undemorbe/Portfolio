// Contact check. Samples a box of space on a grid and writes, for every point, how close two different
// bodies come there. The body list is the same one the path tracer renders.
precision highp float;
precision highp int;
uniform float uP[64];
uniform vec3 uFrom, uSize;  // box being sampled
uniform int uGrid;          // points per side
uniform int uBody;          // -1: any pair, -2: volume and footprint of uMask (0: of all), else this body against uMask
uniform int uMask;          // bodies already known to stand on something; bit 0 is the floor
uniform float uHasFloor;
out vec4 o;

const float PI = 3.14159265;
vec3 gAlbedo, gEmit;
float gRough, gMetal, gCoat, gGlass;
bool gSkipGlass = false;

//SHAPES

//SCENE

// Body 0 is the floor, body i + 1 is body(i).
float part(int k, vec3 p) { return k == 0 ? (uHasFloor > 0.5 ? p.y : 1e5) : body(k - 1, p).x; }

void main() {
  int side = int(ceil(sqrt(float(uGrid))));
  ivec2 px = ivec2(gl_FragCoord.xy);
  ivec2 cell = px / uGrid;
  ivec3 g = ivec3(px - cell * uGrid, cell.y * side + cell.x);
  if (g.z >= uGrid) { o = vec4(1e5); return; }
  vec3 p = uFrom + uSize * vec3(g) / float(uGrid - 1);
  if (uBody == -2) {
    float d = 1e5;
    for (int k = 1; k <= BODIES; k++) if (uMask == 0 || ((uMask >> k) & 1) == 1) d = min(d, part(k, p));
    o = vec4(d, p);
    return;
  }
  if (uBody >= 0) {
    float mine = part(uBody, p), rest = 1e5, who = -1.0;
    for (int k = 0; k <= BODIES; k++) {
      if (k == uBody || ((uMask >> k) & 1) == 0) continue;
      float d = part(k, p);
      if (d < rest) { rest = d; who = float(k); }
    }
    o = vec4(max(mine, rest), who, 0, 0);
    return;
  }
  // The second smallest distance is negative only where two bodies share the same point.
  float a = 1e5, b = 1e5, ia = -1.0, ib = -1.0;
  for (int k = 0; k <= BODIES; k++) {
    float d = part(k, p);
    if (d < a) { b = a; ib = ia; a = d; ia = float(k); }
    else if (d < b) { b = d; ib = float(k); }
  }
  o = vec4(b, ia, ib, 0);
}
