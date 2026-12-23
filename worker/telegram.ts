export type Deliver = (text: string) => Promise<boolean>;

const TIMEOUT_MS = 8_000;

/** Sends plain text (no parse_mode, so a request can't bring its own markup) to one chat. */
export function telegram({ token, chatId }: { token: string; chatId: string }, send: typeof fetch = fetch): Deliver {
  return async (text) => {
    try {
      const response = await send(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const answer = (await response.json()) as { ok?: boolean; description?: string };
      if (answer.ok === true) return true;
      console.error(`Telegram refused the message: ${response.status} ${answer.description ?? ""}`);
    } catch (error) {
      // Only the name: the text of a network error may quote the address, and the token is in it.
      console.error(`Telegram did not answer: ${error instanceof Error ? error.name : "unknown error"}`);
    }
    return false;
  };
}
