import { parseLead } from "../src/lib/lead/lead.ts";
import { leadMessage } from "./message.ts";
import type { Deliver } from "./telegram.ts";

/** A full request in Cyrillic takes about 5 KB. */
const MAX_BODY_BYTES = 16 * 1024;

export type Setup = {
  /** Sites whose pages may send requests. */
  origins: string[];
  /** Whether this visitor may send one more now. */
  allow(visitor: string): Promise<boolean>;
  /** Absent until the bot is set up. */
  deliver?: Deliver;
};

/** Takes a request from the form and passes it on. Knows nothing about Cloudflare, index.ts connects the two. */
export async function handleLead(request: Request, { origins, allow, deliver }: Setup): Promise<Response> {
  const origin = request.headers.get("origin") ?? "";
  if (!origins.includes(origin)) return Response.json({ error: "forbidden" }, { status: 403 });

  const headers = { "access-control-allow-origin": origin, vary: "Origin", "cache-control": "no-store" };
  const refuse = (status: number, error: string, details?: object) => Response.json({ error, ...details }, { status, headers });
  const accept = () => Response.json({ ok: true }, { headers });

  if (request.method === "OPTIONS") {
    const preflight = { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" };
    return new Response(null, { status: 204, headers: { ...headers, ...preflight } });
  }
  if (request.method !== "POST") return refuse(405, "method-not-allowed");

  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) return refuse(413, "too-large");
  let input: unknown;
  try {
    input = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return refuse(400, "invalid-json");
  }

  const parsed = parseLead(input);
  if (!parsed.ok) return refuse(422, "validation", { problems: parsed.problems });
  // People don't see this field. A robot gets the usual answer, so it has nothing to adapt to.
  if ((input as { trap?: unknown }).trap) return accept();

  if (!(await allow(request.headers.get("cf-connecting-ip") ?? "unknown"))) return refuse(429, "rate-limited");
  if (!deliver) {
    console.error("TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set, the request was not delivered");
    return refuse(503, "not-configured");
  }
  return (await deliver(leadMessage(parsed.lead))) ? accept() : refuse(502, "delivery-failed");
}
