import type { Lead, LeadProblems } from "./lead.ts";

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "invalid"; problems: LeadProblems }
  | { ok: false; reason: "too-often" | "failed" };

/** A little longer than the worker waits for Telegram. */
const TIMEOUT_MS = 12_000;

/** Hands a request to the worker. Only its explicit "ok" counts as sent. */
export async function sendLead(url: string, lead: Lead & { trap?: string }, send: typeof fetch = fetch): Promise<SendResult> {
  try {
    const response = await send(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout?.(TIMEOUT_MS),
    });
    if (response.status === 429) return { ok: false, reason: "too-often" };
    const answer = await response.json();
    if (response.ok && answer.ok === true) return { ok: true };
    if (response.status === 422 && answer.problems) return { ok: false, reason: "invalid", problems: answer.problems };
  } catch {
    // No network, a timeout or not JSON: the same to the visitor, the request did not arrive.
  }
  return { ok: false, reason: "failed" };
}
