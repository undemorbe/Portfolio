import type { L } from "@/i18n";

export type StyleId = "metro" | "avant" | "shelf";

/**
 * The versions of this site, the main one first. Same facts from data.ts, a different design each.
 * They are separate pages (see vite.config.ts), so link to them with plain <a href>, not RouterLink.
 */
export const styles: { id: StyleId; path: string; name: L }[] = [
  { id: "avant", path: "/", name: { ru: "Авангард", en: "Avant-garde" } },
  { id: "metro", path: "/metro/", name: { ru: "Метро", en: "Metro" } },
  { id: "shelf", path: "/shelf/", name: { ru: "Полка", en: "Shelf" } },
];

export const stylesLabel: L = { ru: "Версии сайта", en: "Versions of this site" };
