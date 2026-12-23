import type { L } from "@/i18n";
import { common } from "../shared/copy";

/** Words that belong to this version only. Facts about projects and jobs come from data.ts. */
export const copy = {
  ...common,
  cascadeAlt: {
    ru: "Пять наклонных досок лесенкой, по ним скатываются лакированные шары",
    en: "Five tilted boards in a row, lacquered balls roll down from one to the next",
  } as L,

  works: { ru: "Работы", en: "Works" } as L,
  careerLead: {
    ru: "Семь коммерческих продуктов с 2023 года: от стажёра до co-CEO своей студии.",
    en: "Seven commercial products since 2023: from an intern to co-CEO of my own studio.",
  } as L,
  contact: { ru: "Контакты", en: "Contact" } as L,

  inside: { ru: "Как устроен Neiro Peiro", en: "Inside Neiro Peiro" } as L,
  insideAlt: {
    ru: "Макет сервиса из шести деталей: на плите сервера стоят бот и Node, на боте мост, сверху телефон и красная кнопка",
    en: "A model of the service in six parts: the bot and Node stand on the server slab, a bridge on the bot, a phone and a red button on top",
  } as L,

  mobileAlt: {
    ru: "Подвесной мобиль: чёрный диск уравновешивает белый полукруг, красный круг и латунную пластину",
    en: "A hanging mobile: a black disc balances a white half disc, a red circle and a brass plate",
  } as L,
  skills: { ru: "Чем работаю", en: "What I work with" } as L,
  team: { ru: "Что получит команда", en: "What a team gets" } as L,
  write: { ru: "Написать", en: "Write me" } as L,
  writeTelegram: { ru: "Напишите мне в Telegram", en: "Write me on Telegram" } as L,
};

/** Parts of the pinned scene, in the order they land. The order is set by scenes/stack.glsl. */
export const parts: { name: L; text: L }[] = [
  {
    name: { ru: "Сервер", en: "Server" },
    text: { ru: "VPS заказчика за nginx и Cloudflare. Всё остальное стоит на нём.", en: "The customer's VPS behind nginx and Cloudflare. Everything else stands on it." },
  },
  {
    name: { ru: "Бот", en: "Bot" },
    text: { ru: "Он уже работал: свои цены, баланс, MySQL и оплата. В его коде я не поменял ни строки.", en: "It was already live: its own prices, balance, MySQL and payments. I didn't change a line of its code." },
  },
  {
    name: { ru: "Мост на Python", en: "Python bridge" },
    text: { ru: "Импортирует модули бота напрямую, поэтому цены и списания всегда по его правилам.", en: "Imports the bot's modules directly, so prices and charges always follow its rules." },
  },
  {
    name: { ru: "Node-сервер", en: "Node server" },
    text: { ru: "Лента трендов, аналитика, рассылки и админка на SQLite. Без сторонних пакетов.", en: "Trends feed, analytics, broadcasts and an admin on SQLite. No third-party packages." },
  },
  {
    name: { ru: "Клиент на Flutter", en: "Flutter client" },
    text: { ru: "Flutter Web на WebAssembly внутри Telegram: 17 нейросетей и чат, который отвечает по мере генерации.", en: "Flutter Web on WebAssembly inside Telegram: 17 neural networks and a chat that streams its answers." },
  },
  {
    name: { ru: "Запуск", en: "Launch" },
    text: { ru: "Холодный старт на 4G стал легче на 45%: 2,9 МБ вместо 5,3.", en: "Cold start on 4G got 45% lighter: 2.9 MB instead of 5.3." },
  },
];
