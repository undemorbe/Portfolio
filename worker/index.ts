import { handleLead } from "./handler.ts";
import { telegram } from "./telegram.ts";

/** Set in wrangler.jsonc, except the two secrets: those go in with `wrangler secret put`. */
type Env = {
  ALLOWED_ORIGINS: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = env;
    return handleLead(request, {
      origins: env.ALLOWED_ORIGINS.split(","),
      allow: async (visitor) => (await env.LIMITER.limit({ key: visitor })).success,
      deliver: token && chatId ? telegram({ token, chatId }) : undefined,
    });
  },
};
