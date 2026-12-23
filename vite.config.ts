import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// GitHub Pages project site is served from /Portfolio/.
// Local dev stays at root; production build uses the subpath.
export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/Portfolio/" : "/",
  plugins: [vue()],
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
        metro: path("./index.html"),
        avant: path("./avant/index.html"),
        shelf: path("./shelf/index.html"),
      },
    },
  },
}));
