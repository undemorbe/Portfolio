// A cup in its saucer. The foot of the cup stands on the curve of the saucer.
const int BODIES = 3;
const float FOOT = 0.1161;                          // height of the saucer under the rim of the foot
vec2 body(int i, vec3 p) {
  p = turned(p);
  float r = length(p.xz);
  if (i == 0) {
    float d = max(abs(length(p - vec3(0, 2.46, 0)) - 2.4) - 0.03, p.y - 0.3);
    return vec2(min(d, max(max(r - 0.42, -p.y), length(p - vec3(0, 2.46, 0)) * -1.0 + 2.4)) , CREAM);
  }
  vec3 q = p - vec3(0, 1.0, 0);
  if (i == 2) return vec2(max(length(q) - 0.7, q.y - 0.14), COFFEE);
  float d = max(abs(length(q) - 0.735) - 0.035, q.y - 0.3);
  float foot = max(max(r - 0.35, FOOT - p.y), max(p.y - 0.4, 0.72 - length(q)));
  vec3 h = q - vec3(0.8, 0.0, 0);
  float ear = max(length(vec2(length(h.xy) - 0.25, h.z)) - 0.06, 0.74 - length(q));
  return vec2(min(d, min(foot, ear)), MINT);
}
void surface(int id, vec3 p, vec3 n) {
  lacquer(id);
  vec3 q = turned(p);
  if (id == COFFEE) {
    float r = length(q.xz), w = r + 0.06 * sin(atan(q.x, q.z) * 3.0 + r * 9.0);
    if (w > 0.55) gAlbedo = vec3(0.36, 0.14, 0.04);
    else if (w < 0.24 || abs(w - 0.36) < 0.03) gAlbedo = vec3(0.8, 0.6, 0.4);
  }
  if (id == MINT && length(q - vec3(0, 1.0, 0)) < 0.72) gAlbedo = vec3(0.86, 0.79, 0.64);
}
