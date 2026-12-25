import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { finish, MOVED, SITE } from "../../scripts/postbuild.mjs";
import { styles } from "./styles.ts";

const root = new URL("../../", import.meta.url);

test("every version of the site has its own page and is part of the build", () => {
  const config = readFileSync(new URL("vite.config.ts", root), "utf8");
  for (const { id, path } of styles) {
    assert.match(path, /^\/(.+\/)?$/, `${id}: links between versions need the trailing slash`);
    const page = `${path.slice(1)}index.html`;
    assert.ok(existsSync(new URL(page, root)), `${page} is missing`);
    assert.ok(config.includes(`"./${page}"`), `${page} is not listed in vite.config.ts`);
  }
});

test("ids and paths do not repeat", () => {
  assert.equal(new Set(styles.map((s) => s.id)).size, styles.length);
  assert.equal(new Set(styles.map((s) => s.path)).size, styles.length);
});

test("the avant-garde version is the main page, metro and shelf live in folders", () => {
  assert.deepEqual(Object.fromEntries(styles.map((s) => [s.id, s.path])), { avant: "/", metro: "/metro/", shelf: "/shelf/" });
});

test("addresses that moved still lead to a page that exists", () => {
  const dist = mkdtempSync(join(tmpdir(), "portfolio-"));
  mkdirSync(join(dist, "metro"));
  writeFileSync(join(dist, "index.html"), "main");
  writeFileSync(join(dist, "metro/index.html"), `<link rel="canonical" href="${SITE}" />metro`);

  finish(dist);

  const read = (file) => readFileSync(join(dist, file), "utf8");
  assert.equal(read("404.html"), "main");
  assert.match(read("metro/services/index.html"), new RegExp(`canonical" href="${SITE}metro/services/".*metro`));
  const redirects = read("_redirects").trim().split("\n");
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(existsSync(join(dist, to, "index.html")), `${from} leads to ${to}, which is not built`);
    for (const address of [`/${from}`, `/${from}/`]) assert.ok(redirects.includes(`${address} /${to} 301`), address);
  }
  assert.deepEqual(Object.keys(MOVED).sort(), ["avant", "services"]);
});
