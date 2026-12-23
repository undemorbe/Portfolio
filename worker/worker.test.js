import assert from "node:assert/strict";
import { test } from "node:test";
import { handleLead } from "./handler.ts";
import { leadMessage } from "./message.ts";
import { telegram } from "./telegram.ts";

const SITE = "https://undemorbe.github.io";
const lead = { name: "Анна", contact: "@anna_dev", message: "Нужно приложение", lang: "ru", style: "avant" };

/** One request to the worker; `sent` collects what would have reached Telegram. */
async function post(body, { headers = {}, method = "POST", ...deps } = {}) {
  const sent = [];
  const visitors = [];
  const request = new Request("https://lead.test/", {
    method,
    headers: { origin: SITE, "content-type": "application/json", "cf-connecting-ip": "203.0.113.7", ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
  const response = await handleLead(request, {
    origins: [SITE],
    allow: async (visitor) => {
      visitors.push(visitor);
      return true;
    },
    deliver: async (text) => {
      sent.push(text);
      return true;
    },
    ...deps,
  });
  return { response, sent, visitors, json: response.status === 204 ? null : await response.json() };
}

test("a good request is delivered once and confirmed", async () => {
  const { response, json, sent, visitors } = await post(lead);
  assert.equal(response.status, 200);
  assert.deepEqual(json, { ok: true });
  assert.deepEqual(sent, [leadMessage(lead)]);
  assert.deepEqual(visitors, ["203.0.113.7"]);
  assert.equal(response.headers.get("access-control-allow-origin"), SITE);
});

test("the preflight of the site is answered, of others is not", async () => {
  const ours = await post(null, { method: "OPTIONS" });
  assert.equal(ours.response.status, 204);
  assert.equal(ours.response.headers.get("access-control-allow-origin"), SITE);
  assert.match(ours.response.headers.get("access-control-allow-methods"), /POST/);
  assert.match(ours.response.headers.get("access-control-allow-headers"), /content-type/i);

  const theirs = await post(null, { method: "OPTIONS", headers: { origin: "https://evil.test" } });
  assert.equal(theirs.response.status, 403);
  assert.equal(theirs.response.headers.get("access-control-allow-origin"), null);
});

test("other sites, other methods, broken and huge bodies send nothing", async () => {
  const cases = [
    [lead, { headers: { origin: "https://evil.test" } }, 403],
    [lead, { headers: { origin: `${SITE}.evil.test` } }, 403],
    [null, { method: "GET" }, 405],
    ["{", {}, 400],
    [{ ...lead, extra: "x".repeat(20_000) }, {}, 413],
    [{ ...lead, contact: "Анна" }, {}, 422],
  ];
  for (const [body, options, status] of cases) {
    const { response, sent } = await post(body, options);
    assert.equal(response.status, status);
    assert.equal(sent.length, 0, String(status));
  }
});

test("a refused field comes back with the reason, readable by the page", async () => {
  const { response, json } = await post({ ...lead, contact: "Анна" });
  assert.deepEqual(json, { error: "validation", problems: { contact: "unreachable" } });
  assert.equal(response.headers.get("access-control-allow-origin"), SITE);
});

test("a robot that fills the trap field sees a success and sends nothing", async () => {
  const { response, json, sent } = await post({ ...lead, trap: "buy" });
  assert.equal(response.status, 200);
  assert.deepEqual(json, { ok: true });
  assert.equal(sent.length, 0);
});

test("the limit, a failed delivery and a missing setup are errors, never a success", async () => {
  const tooOften = await post(lead, { allow: async () => false });
  assert.equal(tooOften.response.status, 429);
  assert.equal(tooOften.sent.length, 0);

  assert.equal((await post(lead, { deliver: async () => false })).response.status, 502);
  assert.equal((await post(lead, { deliver: undefined })).response.status, 503);
});

test("the message names the sender first and fits into one Telegram message", () => {
  assert.equal(leadMessage(lead), "Новая заявка с портфолио\n\nИмя: Анна\nСвязь: @anna_dev\nСтраница: Авангард, русский\n\nНужно приложение");
  assert.ok(!leadMessage({ name: "A", contact: "@anna", message: "Hi" }).includes("Страница"));
  const longest = { ...lead, name: "я".repeat(80), contact: "a".repeat(120), message: "я".repeat(2000) };
  assert.ok(leadMessage(longest).length <= 4096);
});

test("Telegram gets plain text in the chat of the owner", async () => {
  let seen;
  const deliver = telegram({ token: "1:abc", chatId: "42" }, async (url, init) => {
    seen = { url, ...init };
    return Response.json({ ok: true, result: {} });
  });
  assert.equal(await deliver("<b>5 < 6</b>"), true);
  assert.equal(seen.url, "https://api.telegram.org/bot1:abc/sendMessage");
  const body = JSON.parse(seen.body);
  assert.equal(body.chat_id, "42");
  assert.equal(body.text, "<b>5 < 6</b>");
  assert.equal(body.parse_mode, undefined);
});

test("a refusal or silence of Telegram is a failure, and the token stays out of the log", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const refused = telegram({ token: "1:abc", chatId: "42" }, async () => Response.json({ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }, { status: 403 }));
  const broken = telegram({ token: "1:abc", chatId: "42" }, async (url) => {
    throw new Error(`cannot reach ${url}`);
  });
  assert.equal(await refused("hi"), false);
  assert.equal(await broken("hi"), false);
  assert.equal(log.mock.callCount(), 2);
  const logged = log.mock.calls.flatMap((call) => call.arguments).join(" ");
  assert.match(logged, /bot was blocked/);
  assert.ok(!logged.includes("1:abc"));
});
