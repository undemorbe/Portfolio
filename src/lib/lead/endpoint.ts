/**
 * Address of the worker that passes requests to Telegram (worker/).
 * Empty in a production build without VITE_LEAD_URL: then the pages show Telegram alone, without a form that can't send.
 */
export const leadUrl: string = import.meta.env.VITE_LEAD_URL || (import.meta.env.DEV ? "http://localhost:8787" : "");
