import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = "https://undemorbe.github.io/Portfolio/";

/** Addresses that were public before avant became the main page, and where they live now. */
export const MOVED = { avant: "", services: "metro/services/" };

const redirect = (url, path = new URL(url).pathname) => `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <title>Борис Станьков</title>
    <link rel="canonical" href="${url}" />
    <script>location.replace(${JSON.stringify(path)} + location.search + location.hash);</script>
    <meta http-equiv="refresh" content="1; url=${path}" />
  </head>
  <body><a href="${path}">${url}</a></body>
</html>
`;

/** GitHub Pages has no rewrites, so every address has to be a file. */
export function finish(dist) {
  const write = (dir, html) => {
    mkdirSync(join(dist, dir), { recursive: true });
    writeFileSync(join(dist, dir, "index.html"), html);
  };

  copyFileSync(join(dist, "index.html"), join(dist, "404.html"));

  // The metro version is an SPA with a second route: the same page, opened by its own address.
  const metro = readFileSync(join(dist, "metro/index.html"), "utf8");
  write("metro/services", metro.replace(`rel="canonical" href="${SITE}"`, `rel="canonical" href="${SITE}metro/services/"`));

  for (const [from, to] of Object.entries(MOVED)) write(from, redirect(SITE + to));

  // Jekyll would skip folders that start with an underscore.
  writeFileSync(join(dist, ".nojekyll"), "");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  finish(resolve(process.cwd(), "dist"));
  console.log("postbuild: 404.html, metro/services, redirects, .nojekyll");
}
