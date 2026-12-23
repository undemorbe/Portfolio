import assert from "node:assert/strict";
import { test } from "node:test";
import { sendLead } from "./send.ts";

const lead = { name: "Анна", contact: "@anna_dev", message: "Привет", lang: "ru", style: "avant" };
const answering = (body, status) => async () => Response.json(body, { status });

test("the request goes out as JSON together with the trap field", async () => {
  let seen;
  const result = await sendLead("https://lead.test", { ...lead, trap: "" }, async (url, init) => {
    seen = { url, ...init };
    return Response.json({ ok: true });
  });
  assert.deepEqual(result, { ok: true });
  assert.equal(seen.url, "https://lead.test");
  assert.equal(seen.method, "POST");
  assert.equal(seen.headers["content-type"], "application/json");
  assert.deepEqual(JSON.parse(seen.body), { ...lead, trap: "" });
});

test("only a confirmed delivery counts as sent", async () => {
  assert.deepEqual(await sendLead("https://lead.test", lead, answering({}, 200)), { ok: false, reason: "failed" });
  assert.deepEqual(await sendLead("https://lead.test", lead, async () => new Response("<html>", { status: 200 })), { ok: false, reason: "failed" });
  assert.deepEqual(await sendLead("https://lead.test", lead, answering({ error: "delivery-failed" }, 502)), { ok: false, reason: "failed" });
});

test("a refused field, a hurry and a broken network are told apart", async () => {
  assert.deepEqual(await sendLead("https://lead.test", lead, answering({ error: "validation", problems: { contact: "unreachable" } }, 422)), {
    ok: false,
    reason: "invalid",
    problems: { contact: "unreachable" },
  });
  assert.deepEqual(await sendLead("https://lead.test", lead, answering({ error: "rate-limited" }, 429)), { ok: false, reason: "too-often" });
  assert.deepEqual(
    await sendLead("https://lead.test", lead, async () => {
      throw new TypeError("Failed to fetch");
    }),
    { ok: false, reason: "failed" }
  );
});
