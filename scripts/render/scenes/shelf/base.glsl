// Shared by everything on the shelf. uP[0] is the turn of the object.
vec3 turned(vec3 p) { p.xz = rot(uP[0]) * p.xz; return p; }

const int CREAM = 1, BLACK = 2, TOMATO = 3, YELLOW = 4, MINT = 5, COBALT = 6, PINK = 7, OXBLOOD = 8;
const int STEEL = 9, BRASS = 10, WOOD = 11, LEAF = 12, KRAFT = 13, COFFEE = 14, WHITE = 15;

void lacquer(int id) {
  gCoat = 0.8; gRough = 0.16; gMetal = 0.0;
  if (id == CREAM) gAlbedo = vec3(0.86, 0.79, 0.64);
  else if (id == BLACK) gAlbedo = vec3(0.012);
  else if (id == TOMATO) gAlbedo = vec3(0.86, 0.06, 0.018);
  else if (id == YELLOW) gAlbedo = vec3(1.0, 0.6, 0.008);
  else if (id == MINT) gAlbedo = vec3(0.16, 0.56, 0.38);
  else if (id == COBALT) gAlbedo = vec3(0.012, 0.055, 0.5);
  else if (id == PINK) gAlbedo = vec3(0.9, 0.27, 0.34);
  else if (id == OXBLOOD) gAlbedo = vec3(0.12, 0.008, 0.014);
  else if (id == STEEL) { gAlbedo = vec3(0.74, 0.75, 0.78); gMetal = 1.0; gRough = 0.22; }
  else if (id == BRASS) { gAlbedo = vec3(1.0, 0.6, 0.2); gMetal = 1.0; gRough = 0.22; }
  else if (id == WOOD) { gAlbedo = vec3(0.56, 0.3, 0.11); gRough = 0.45; gCoat = 0.35; }
  else if (id == LEAF) { gAlbedo = vec3(0.06, 0.34, 0.03); gRough = 0.3; }
  else if (id == KRAFT) { gAlbedo = vec3(0.5, 0.29, 0.13); gRough = 0.7; gCoat = 0.15; }
  else if (id == COFFEE) { gAlbedo = vec3(0.045, 0.014, 0.005); gRough = 0.08; }
  else gAlbedo = vec3(0.88);
}
