import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SITE } from "../../scripts/postbuild.mjs";
import { site } from "../data.ts";
import { styles } from "./styles.ts";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
/** The wrangler configs keep every comment on a line of its own. */
const config = (file) => JSON.parse(read(file).replace(/^\s*\/\/.*$/gm, ""));

const pages = styles.map(({ path }) => ({ path, file: `${path.slice(1)}index.html` }));

test("the site lives at the root of its own subdomain", () => {
  assert.equal(SITE, "https://boris-the-dev.milo-studio.org/");
  assert.equal(`${site.url}/`, SITE);
});

test("pages, the sitemap and robots.txt name the current address and never the old one", () => {
  for (const { path, file } of pages) {
    const html = read(file);
    assert.ok(html.includes(`rel="canonical" href="${SITE}"`), `${file}: canonical`);
    assert.ok(html.includes(`property="og:url" content="${SITE}${path.slice(1)}"`), `${file}: og:url`);
    assert.ok(html.includes(`property="og:image" content="${SITE}`), `${file}: og:image`);
  }
  assert.ok(read("public/robots.txt").includes(`Sitemap: ${SITE}sitemap.xml`));
  assert.ok(read("public/sitemap.xml").includes(`<loc>${SITE}</loc>`));
  for (const file of [...pages.map((p) => p.file), "public/robots.txt", "public/sitemap.xml", "src/data.ts"]) {
    assert.ok(!read(file).includes("github.io/Portfolio"), `${file} still has the old address`);
  }
});

test("the site worker serves the build on that address only", () => {
  const { routes, assets, workers_dev } = config("wrangler.jsonc");
  assert.deepEqual(routes, [{ pattern: new URL(SITE).hostname, custom_domain: true }]);
  assert.equal(workers_dev, false, "a second public address would be a copy of the site");
  assert.equal(assets.directory, "dist");
  assert.equal(assets.not_found_handling, "404-page");
  assert.deepEqual(assets.run_worker_first, ["/*.mp4"], "only films need code, the rest is served for free");
});

test("the request form of the site is allowed by its worker", () => {
  const origins = config("worker/wrangler.jsonc").vars.ALLOWED_ORIGINS.split(",");
  assert.ok(origins.includes(new URL(SITE).origin));
});
