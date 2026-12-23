// The architecture of one project as things standing on each other.
// uP: 0..5 how high each part still is above its place, 6 turn
const int BODIES = 6;

vec2 body(int i, vec3 p) {
  p.xz = rot(uP[6]) * p.xz;
  p.y -= uP[i];
  if (i == 0) return vec2(box(p - vec3(0, 0.175, 0), vec3(2.35, 0.175, 1.45), 0.02), 6.0);       // the server
  if (i == 1) return vec2(box(p - vec3(-0.95, 0.75, 0), vec3(1.0, 0.4, 1.05), 0.02), 1.0);       // the bot
  if (i == 2) {                                                                                  // the bridge
    vec3 q = p - vec3(-0.95, 1.4, 0);
    float arch = max(abs(q.x) - 0.62, length(vec2(q.x, max(q.y + 0.25, 0.0) * 1.9)) - 0.62);
    return vec2(extrude(max(box2(q.xy, vec2(1.0, 0.25)), -arch), q.z, 0.85, 0.015), 7.0);
  }
  if (i == 3) return vec2(disc(p - vec3(1.3, 1.0, 0), 0.8, 0.65, 0.02), 3.0);                    // the Node server
  if (i == 4) return vec2(extrude(box2(p.xz, vec2(1.85, 0.75)) - 0.28, p.y - 1.75, 0.1, 0.03), 8.0); // the client
  return vec2(disc(p - vec3(1.3, 1.95, 0), 0.4, 0.1, 0.05), 5.0);                                // the button
}
void surface(int id, vec3 p, vec3 n) {
  gCoat = 0.6;
  if (id == 1) { gAlbedo = vec3(0.86, 0.86, 0.85); gRough = 0.4; }
  else if (id == 3) { gAlbedo = vec3(0.012, 0.022, 0.93); gRough = 0.2; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.14; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.15, 0.075); gRough = 0.25; }
  else if (id == 7) { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.25; gMetal = 1.0; }
  else {
    p.xz = rot(uP[6]) * p.xz;
    bool screen = n.y > 0.7 && box2(p.xz, vec2(1.8, 0.7)) < 0.18;
    gAlbedo = screen ? vec3(0.02) : vec3(0.86, 0.86, 0.85); gRough = screen ? 0.12 : 0.3;
  }
}
