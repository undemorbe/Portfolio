import type { Lang } from "@/i18n";
import { styles, type StyleId } from "../styles.ts";

/** A request to work together. The form and the worker (worker/) check it by the same rules. */
export type Lead = {
  name: string;
  contact: string;
  message: string;
  /** Where it was written: which language to answer in and which version of the site brought it. */
  lang?: Lang;
  style?: StyleId;
};

/** Longest value of each field. Together they fit into one Telegram message (4096). */
export const LIMITS = { name: 80, contact: 120, message: 2000 } as const;

export type LeadField = keyof typeof LIMITS;
export type LeadProblem = "missing" | "too-long" | "unreachable";
export type LeadProblems = Partial<Record<LeadField, LeadProblem>>;
export type ParsedLead = { ok: true; lead: Lead } | { ok: false; problems: LeadProblems };

/** What one can reply to, wherever it stands in the text: "Anna, anna@site.ru" is fine. */
const REACHABLE = [
  /[^\s@]+@[^\s@]+\.[^\s@]{2,}/, // email
  /(^|\s)@\w{4,}/, // @username
  /\d(?:[\s().-]*\d){6,14}/, // phone, 7 to 15 digits
  /[\w-]+\.[a-z]{2,}\/\S/i, // profile link, t.me/anna
];

const text = (value: unknown) => (typeof value === "string" ? value : "");
/** One line, so that a name can't pretend to be the next line of the notification. */
const line = (value: unknown) => text(value).replace(/[\s\p{Cc}]+/gu, " ").trim();
const paragraphs = (value: unknown) =>
  text(value)
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export function parseLead(input: unknown): ParsedLead {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const fields: Record<LeadField, string> = { name: line(raw.name), contact: line(raw.contact), message: paragraphs(raw.message) };

  const problems: LeadProblems = {};
  for (const field of Object.keys(LIMITS) as LeadField[]) {
    if (!fields[field]) problems[field] = "missing";
    else if (fields[field].length > LIMITS[field]) problems[field] = "too-long";
  }
  if (!problems.contact && !REACHABLE.some((pattern) => pattern.test(fields.contact))) problems.contact = "unreachable";
  if (Object.keys(problems).length) return { ok: false, problems };

  const lang = raw.lang === "ru" || raw.lang === "en" ? raw.lang : undefined;
  const style = styles.find((s) => s.id === raw.style)?.id;
  return { ok: true, lead: { ...fields, lang, style } };
}
