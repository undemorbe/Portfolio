import assert from "node:assert/strict";
import { test } from "node:test";
import { projects, ui } from "./data.ts";

const STORES = { "play.google.com": "Google Play" };

test("a link that leads to an app store says so instead of promising a site", () => {
  const inStores = projects.filter((p) => p.liveUrl && STORES[new URL(p.liveUrl).hostname]);
  assert.ok(inStores.length > 0, "Q-Story is published on Google Play");
  for (const { slug, liveUrl, liveLabel } of inStores) {
    const store = STORES[new URL(liveUrl).hostname];
    for (const lang of ["ru", "en"]) {
      assert.ok(liveLabel?.[lang].includes(store), `${slug}: the ${lang} label does not name ${store}`);
      assert.notEqual(liveLabel[lang], ui.live[lang]);
    }
  }
});
