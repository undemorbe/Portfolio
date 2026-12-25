import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = "https://boris-the-dev.milo-studio.org/";

/** Addresses that were public before avant became the main page, and where they live now. */
export const MOVED = { avant: "", services: "metro/services/" };

/** The build is served as plain files (wrangler.jsonc), so every address has to be a file or a line in _redirects. */
export function finish(dist) {
  const write = (dir, html) => {
    mkdirSync(join(dist, dir), { recursive: true });
    writeFileSync(join(dist, dir, "index.html"), html);
  };

  copyFileSync(join(dist, "index.html"), join(dist, "404.html"));

  // The metro version is an SPA with a second route: the same page, opened by its own address.
  const metro = readFileSync(join(dist, "metro/index.html"), "utf8");
  write("metro/services", metro.replace(`rel="canonical" href="${SITE}"`, `rel="canonical" href="${SITE}metro/services/"`));

  // Cloudflare matches the address exactly, with and without the trailing slash.
  const redirects = Object.entries(MOVED).flatMap(([from, to]) => [`/${from}`, `/${from}/`].map((address) => `${address} /${to} 301`));
  writeFileSync(join(dist, "_redirects"), `${redirects.join("\n")}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  finish(resolve(process.cwd(), "dist"));
  console.log("postbuild: 404.html, metro/services, _redirects");
}
