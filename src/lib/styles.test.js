import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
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
