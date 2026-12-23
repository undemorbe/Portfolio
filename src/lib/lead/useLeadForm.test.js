import { test } from "node:test";
import assert from "node:assert/strict";
import { nextTick } from "vue";
import { useLeadForm } from "./useLeadForm.ts";

const good = { name: "Анна", contact: "@anna_dev", message: "Нужно приложение" };

/** A form with a stand-in for the network: `answers` are given back one by one. */
function setup(...answers) {
  const sent = [];
  let delivered = 0;
  const form = useLeadForm({
    context: () => ({ lang: "ru", style: "shelf" }),
    send: async (lead) => (sent.push(lead), answers.shift()),
    onSent: () => delivered++,
  });
  return { form, sent, delivered: () => delivered };
}

test("nothing leaves the page until the fields are right", async () => {
  const { form, sent } = setup();
  form.fields.name = "Анна";
  form.fields.contact = "Анна";
  await form.submit();
  assert.deepEqual(form.problems.value, { contact: "unreachable", message: "missing" });
  assert.equal(form.status.value, "idle");
  assert.equal(sent.length, 0);
});

test("a complaint goes away when its field is edited, the others stay", async () => {
  const { form } = setup();
  await form.submit();
  form.fields.contact = "@a";
  await nextTick();
  assert.deepEqual(form.problems.value, { name: "missing", message: "missing" });
});

test("sends the request with the page it came from", async () => {
  const { form, sent, delivered } = setup({ ok: true });
  Object.assign(form.fields, good);
  const done = form.submit();
  assert.equal(form.status.value, "sending");
  await done;
  assert.equal(form.status.value, "sent");
  assert.equal(delivered(), 1);
  assert.deepEqual(sent, [{ ...good, lang: "ru", style: "shelf", trap: "" }]);
});

test("a second click while sending does not send twice", async () => {
  const { form, sent } = setup({ ok: true });
  Object.assign(form.fields, good);
  await Promise.all([form.submit(), form.submit()]);
  assert.equal(sent.length, 1);
});

test("the text survives a failure and can be sent again", async () => {
  const { form, delivered } = setup({ ok: false, reason: "failed" }, { ok: false, reason: "too-often" }, { ok: true });
  Object.assign(form.fields, good);
  await form.submit();
  assert.equal(form.status.value, "failed");
  assert.deepEqual({ ...form.fields }, good);
  await form.submit();
  assert.equal(form.status.value, "too-often");
  assert.equal(delivered(), 0);
  await form.submit();
  assert.equal(form.status.value, "sent");
});

test("shows what the worker did not accept", async () => {
  const { form } = setup({ ok: false, reason: "invalid", problems: { name: "too-long" } });
  Object.assign(form.fields, good);
  await form.submit();
  assert.deepEqual(form.problems.value, { name: "too-long" });
  assert.equal(form.status.value, "idle");
});
