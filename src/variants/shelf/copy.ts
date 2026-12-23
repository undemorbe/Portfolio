import type { L } from "@/i18n";
import { projects } from "@/data";
import { common } from "../shared/copy";

/** Words that belong to this version only. Facts about projects and jobs come from data.ts. */
export const copy = {
  ...common,
  projects: { ru: "Проекты", en: "Projects" } as L,
  skills: { ru: "Навыки", en: "Skills" } as L,
  contact: { ru: "Контакты", en: "Contact" } as L,

  shelfHint: {
    ru: `${projects.length} проектов на полках. Снимите любой, чтобы прочитать состав.`,
    en: `${projects.length} projects on the shelves. Take one down to read what's inside.`,
  } as L,
  emptyPlace: { ru: "Здесь может стоять ваш проект", en: "Your project could stand here" } as L,
  freePlace: { ru: "место свободно", en: "place is free" } as L,
  ingredients: { ru: "Состав", en: "Ingredients" } as L,
  close: { ru: "Закрыть", en: "Close" } as L,

  aisles: { ru: "Навыки по отделам", en: "Skills by aisle" } as L,

  servedBy: { ru: "Вас обслуживает Борис", en: "Served by Boris" } as L,
  total: { ru: "Итого", en: "Total" } as L,
  totalValue: { ru: "7 коммерческих продуктов с 2023 года", en: "7 commercial products since 2023" } as L,
  keepReceipt: { ru: "Чек можно забрать с собой", en: "Keep the receipt" } as L,

  checkout: { ru: "Касса", en: "Checkout" } as L,
  scan: { ru: "Наведите камеру телефона - откроется Telegram", en: "Point your phone camera here to open Telegram" } as L,
};
