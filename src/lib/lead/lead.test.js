import assert from "node:assert/strict";
import { test } from "node:test";
import { LIMITS, parseLead } from "./lead.ts";

const good = { name: "Анна", contact: "@anna_dev", message: "Нужно приложение на Flutter", lang: "ru", style: "avant" };
const problems = (input) => {
  const result = parseLead(input);
  return result.ok ? {} : result.problems;
};

test("a complete request passes and keeps where it came from", () => {
  assert.deepEqual(parseLead(good), { ok: true, lead: good });
});

test("empty fields are named one by one", () => {
  assert.deepEqual(problems({ name: " ", contact: "", message: "\n" }), { name: "missing", contact: "missing", message: "missing" });
});

test("anything that is not an object with strings is refused, not crashed on", () => {
  for (const input of [null, undefined, "text", 5, [], { name: 1, contact: {}, message: [] }]) {
    assert.deepEqual(problems(input), { name: "missing", contact: "missing", message: "missing" });
  }
});

test("a contact has to be something one can reply to", () => {
  for (const contact of ["@anna_dev", "anna@site.ru", "Анна, +7 (900) 123-45-67", "t.me/anna", "https://vk.com/anna", "89001234567"]) {
    assert.deepEqual(problems({ ...good, contact }), {}, contact);
  }
  for (const contact of ["Анна", "телеграм", "12345", "@", "anna@"]) {
    assert.deepEqual(problems({ ...good, contact }), { contact: "unreachable" }, contact);
  }
});

test("the limits are the last length that still passes", () => {
  const long = (field, extra) => ({ ...good, [field]: field === "contact" ? `@${"a".repeat(LIMITS.contact - 1 + extra)}` : "я".repeat(LIMITS[field] + extra) });
  for (const field of Object.keys(LIMITS)) {
    assert.deepEqual(problems(long(field, 0)), {}, field);
    assert.deepEqual(problems(long(field, 1)), { [field]: "too-long" }, field);
  }
});

test("a name or a contact stays on one line, a message keeps its lines", () => {
  const { lead } = parseLead({ ...good, name: " Анна\nСвязь: @fake ", contact: "@anna_dev\u0000\r\n", message: "Раз\r\n\r\n\r\n\r\nдва\u0007 " });
  assert.equal(lead.name, "Анна Связь: @fake");
  assert.equal(lead.contact, "@anna_dev");
  assert.equal(lead.message, "Раз\n\nдва");
});

test("an unknown language or version is dropped, the request is not", () => {
  const { lead } = parseLead({ ...good, lang: "de", style: "<b>" });
  assert.equal(lead.lang, undefined);
  assert.equal(lead.style, undefined);
});
