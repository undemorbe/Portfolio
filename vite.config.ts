import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

/** The metro version has routes of its own; in the build scripts/postbuild.mjs does the same job. */
const metroRoutes: Plugin = {
  name: "metro-routes",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url?.startsWith("/metro/services")) req.url = "/metro/";
      next();
    });
  },
};

// GitHub Pages project site is served from /Portfolio/.
// Local dev stays at root; production build uses the subpath.
export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/Portfolio/" : "/",
  plugins: [vue(), metroRoutes],
  resolve: {
    alias: {
      "@": path("./src"),
    },
  },
  build: {
    target: "es2020",
    sourcemap: false,
    rollupOptions: {
      // One page per version of the site, listed in src/lib/styles.ts
      input: {
        avant: path("./index.html"),
        metro: path("./metro/index.html"),
        shelf: path("./shelf/index.html"),
      },
    },
  },
}));
