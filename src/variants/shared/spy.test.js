import assert from "node:assert/strict";
import { test } from "node:test";
import { activeSection } from "./spy.ts";

const page = (scroll) => [
  { id: "works", top: 900 - scroll },
  { id: "career", top: 3000 - scroll },
  { id: "contact", top: 5000 - scroll },
];

test("nothing is active above the first section", () => {
  assert.equal(activeSection(page(0), 400), null);
  assert.equal(activeSection([], 400), null);
});

test("a section becomes active when its top reaches the reading line", () => {
  assert.equal(activeSection(page(499), 400), null);
  assert.equal(activeSection(page(500), 400), "works");
  assert.equal(activeSection(page(2600), 400), "career");
});

test("it stays active until the next one comes, whatever stands between them", () => {
  assert.equal(activeSection(page(2599), 400), "works");
  assert.equal(activeSection(page(9000), 400), "contact");
});
