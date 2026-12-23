import type { L } from "@/i18n";

export type StyleId = "metro" | "avant" | "shelf";

/**
 * The versions of this site. Same facts from data.ts, a different design each.
 * They are separate pages (see vite.config.ts), so link to them with plain <a href>, not RouterLink.
 */
export const styles: { id: StyleId; path: string; name: L }[] = [
  { id: "metro", path: "/", name: { ru: "Метро", en: "Metro" } },
  { id: "avant", path: "/avant/", name: { ru: "Авангард", en: "Avant-garde" } },
  { id: "shelf", path: "/shelf/", name: { ru: "Полка", en: "Shelf" } },
];

export const stylesLabel: L = { ru: "Версии сайта", en: "Versions of this site" };
