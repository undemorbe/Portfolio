import assert from "node:assert/strict";
import { test } from "node:test";
import { withRanges } from "./range.ts";

const FILM = "0123456789";
const ETAG = '"film"';

/** One request for a film of ten bytes, answered the way Workers static assets do: always in full. */
async function get(headers = {}, { method = "GET", file } = {}) {
  const request = new Request("https://site.test/films/a.mp4", { method, headers });
  const full = new Response(method === "HEAD" ? null : FILM, { headers: { "content-type": "video/mp4", "content-length": "10", etag: ETAG } });
  const response = await withRanges(request, file ?? full);
  return { response, body: await response.text(), header: (name) => response.headers.get(name) };
}

test("a part of the film is sent as a part, with its place in the whole", async () => {
  const cases = [
    ["bytes=0-1", "01", "bytes 0-1/10"], // the first thing Safari asks for
    ["bytes=4-", "456789", "bytes 4-9/10"],
    ["bytes=4-400", "456789", "bytes 4-9/10"],
    ["bytes=-3", "789", "bytes 7-9/10"],
    ["bytes=-400", FILM, "bytes 0-9/10"],
  ];
  for (const [range, part, place] of cases) {
    const { response, body, header } = await get({ range });
    assert.equal(response.status, 206, range);
    assert.equal(body, part, range);
    assert.equal(header("content-range"), place, range);
    assert.equal(header("content-length"), String(part.length), range);
    assert.equal(header("content-type"), "video/mp4");
    assert.equal(header("etag"), ETAG);
  }
});

test("without a usable range the whole film is sent, and the browser learns that parts are possible", async () => {
  for (const range of [undefined, "bytes=-", "bytes=5-2", "bytes=0-1,4-5", "frames=0-1"]) {
    const { response, body, header } = await get(range ? { range } : {});
    assert.equal(response.status, 200, range);
    assert.equal(body, FILM, range);
    assert.equal(header("accept-ranges"), "bytes", range);
  }
});

test("a range past the end is refused with the real size", async () => {
  for (const range of ["bytes=10-", "bytes=-0"]) {
    const { response, header } = await get({ range });
    assert.equal(response.status, 416, range);
    assert.equal(header("content-range"), "bytes */10", range);
  }
});

test("a part of another version of the film is not mixed in", async () => {
  assert.equal((await get({ range: "bytes=4-", "if-range": ETAG })).response.status, 206);
  assert.equal((await get({ range: "bytes=4-", "if-range": '"older"' })).response.status, 200);
});

test("HEAD, 304 and 404 pass through", async () => {
  const head = await get({ range: "bytes=0-1" }, { method: "HEAD" });
  assert.equal(head.response.status, 200);
  assert.equal(head.header("content-length"), "10");
  for (const status of [304, 404]) {
    assert.equal((await get({ range: "bytes=0-1" }, { file: new Response(null, { status }) })).response.status, status);
  }
});
