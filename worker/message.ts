import type { Lead } from "../src/lib/lead/lead.ts";
import { styles } from "../src/lib/styles.ts";

const LANG = { ru: "русский", en: "английский" };

/** The notification as it looks in Telegram. The visitor's own text goes last, so it can't imitate the lines above. */
export function leadMessage(lead: Lead): string {
  const style = styles.find((s) => s.id === lead.style)?.name.ru;
  const page = [style, lead.lang && LANG[lead.lang]].filter(Boolean).join(", ");
  return [
    "Новая заявка с портфолио",
    "",
    `Имя: ${lead.name}`,
    `Связь: ${lead.contact}`,
    ...(page ? [`Страница: ${page}`] : []),
    "",
    lead.message,
  ].join("\n");
}
